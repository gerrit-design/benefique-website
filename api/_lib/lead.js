// Lead validation, qualification scoring and the signed lead token.
//
// The token is what lets /api/book-slot trust "this person passed Turnstile and
// scored qualified" without trusting the browser. HMAC-SHA256 over a small JSON
// payload; the browser can read it but cannot forge or alter it.
//
// Env: LEAD_TOKEN_SECRET (32+ random bytes, base64/hex). Without it no token is
// issued, so nobody can self-book — the lead itself still reaches Formspree.

import crypto from 'node:crypto';

export const TOKEN_TTL_SECONDS = 7 * 24 * 3600;

import { REVENUE_BANDS } from '../../src/data/positioning.js';
import { CENTER_OPTIONS, ORG_TYPES, EXPLORING_TIMING, isFreeWebmail } from '../../src/data/lead-options.js';

export { REVENUE_BANDS, CENTER_OPTIONS, ORG_TYPES, EXPLORING_TIMING, isFreeWebmail };

// Each form: where it goes in Formspree and what it must contain.
// The browser never chooses the endpoint.
export const FORMS = {
  homepage: {
    endpoint: 'https://formspree.io/f/mzdjjprp',
    subject: 'New Benefique Application',
    required: ['name', 'email', 'business', 'revenue', 'org_type', 'centers'],
  },
  contact: {
    endpoint: 'https://formspree.io/f/xlgvzwyo',
    subject: 'New Benefique Contact Application',
    required: ['name', 'email', 'business', 'role', 'org_type', 'centers', 'revenue'],
  },
  'radiology-intake': {
    endpoint: 'https://formspree.io/f/mzdjjprp',
    subject: 'New Radiology Engagement Intake',
    required: ['name', 'role', 'email', 'business', 'centers', 'revenue', 'books_today', 'stop', 'timing'],
    impliedOrgType: 'Multi-center imaging / radiology group',
  },
};

// Everything else the forms send; anything not listed is dropped.
const OPTIONAL_FIELDS = [
  'phone', 'current_situation', 'headache', 'modalities', 'accounting_system',
  'ris_system', 'billing_company', 'context', 'source', 'intake_ref',
];

export function isValidEmail(s) {
  return typeof s === 'string' && s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
}

const clip = (v, n) => String(v ?? '').trim().slice(0, n);

/** Normalise and validate. Returns { fields } or { error, missing }. */
export function cleanLead(formKey, body) {
  const spec = FORMS[formKey];
  if (!spec) return { error: 'unknown_form' };
  const fields = {};
  for (const k of [...spec.required, ...OPTIONAL_FIELDS]) {
    const v = body[k];
    if (v === undefined || v === null || v === '') continue;
    if (k === 'modalities') {
      const arr = (Array.isArray(v) ? v : [v]).map((x) => clip(x, 40)).filter(Boolean).slice(0, 12);
      if (arr.length) fields[k] = arr;
    } else {
      fields[k] = clip(v, k === 'headache' || k === 'context' ? 3000 : 200);
    }
  }
  if (fields.email) fields.email = fields.email.toLowerCase();
  const missing = spec.required.filter((k) => !fields[k]);
  if (missing.length) return { error: 'missing_fields', missing };
  if (!isValidEmail(fields.email)) return { error: 'invalid_email', missing: ['email'] };
  if (!REVENUE_BANDS.includes(fields.revenue)) return { error: 'invalid_revenue', missing: ['revenue'] };
  if (!CENTER_OPTIONS.includes(fields.centers)) return { error: 'invalid_centers', missing: ['centers'] };
  if (spec.impliedOrgType) fields.org_type = spec.impliedOrgType;
  if (!ORG_TYPES.includes(fields.org_type)) return { error: 'invalid_org_type', missing: ['org_type'] };
  return { fields };
}

/**
 * qualified = revenue $5M+ AND a multi-center / complex healthcare fit AND not "Exploring".
 *   fit: a healthcare/imaging organisation with 2+ centers, or one that
 *        describes itself as a multi-center imaging or multi-site healthcare group.
 *   Timing is only asked on the radiology intake; where it is absent it does not count against.
 * Returns { qualified, reasons[] } — reasons go to Formspree only, never to the browser.
 */
export function scoreLead(fields) {
  const reasons = [];
  const revenueOk = fields.revenue !== 'Under $5M';
  if (!revenueOk) reasons.push('revenue under $5M');
  const healthcare = fields.org_type !== 'Non-healthcare business';
  if (!healthcare) reasons.push('non-healthcare');
  const multiCenter = fields.centers !== '1';
  const multiType = fields.org_type === ORG_TYPES[0] || fields.org_type === ORG_TYPES[2];
  const fit = healthcare && (multiCenter || multiType);
  if (healthcare && !fit) reasons.push('single site');
  const timingOk = fields.timing !== EXPLORING_TIMING;
  if (!timingOk) reasons.push('timing: exploring');
  const qualified = revenueOk && fit && timingOk;
  return { qualified, reasons: qualified ? ['meets all criteria'] : reasons };
}

const b64url = (buf) => Buffer.from(buf).toString('base64url');

function sign(data, secret) {
  return crypto.createHmac('sha256', secret).update(data).digest('base64url');
}

/** Token carries just what book-slot needs: who, whether they may self-book, intake context. */
export function issueLeadToken(payload, secret = process.env.LEAD_TOKEN_SECRET) {
  if (!secret) return null;
  const body = b64url(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS }));
  return `${body}.${sign(body, secret)}`;
}

/** Returns the payload, or null if missing, forged, or expired. */
export function verifyLeadToken(token, secret = process.env.LEAD_TOKEN_SECRET) {
  if (!secret || typeof token !== 'string' || token.length > 4000) return null;
  const [body, mac] = token.split('.');
  if (!body || !mac) return null;
  const expected = sign(body, secret);
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

/** Stable, non-reversible id for a lead's email (used as a Calendar private property). */
export function emailKey(email) {
  return crypto.createHash('sha256').update(String(email).toLowerCase().trim()).digest('hex').slice(0, 32);
}
