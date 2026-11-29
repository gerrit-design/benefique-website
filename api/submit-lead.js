// POST /api/submit-lead — sits in front of Formspree for every application form.
//
//   1. Verifies the Cloudflare Turnstile token.
//   2. Validates the form's required fields (server-side list, per form).
//   3. Scores qualified true/false and flags free-webmail addresses.
//   4. Forwards the enriched lead to that form's Formspree endpoint (awaited).
//   5. Returns { qualified, leadToken, webmail } so /thank-you can gate the calendar.
//
// Fails toward keeping the lead: if Turnstile or the token secret is not
// configured, the lead is still forwarded but cannot self-book (qualified:false
// to the browser, the real score in the email, flagged for Gerrit).
//
// Env: TURNSTILE_SECRET_KEY, LEAD_TOKEN_SECRET

import { cleanLead, scoreLead, isFreeWebmail, issueLeadToken, FORMS } from './_lib/lead.js';
import { verifyTurnstile, clientIp } from './_lib/turnstile.js';

async function forwardToFormspree(endpoint, payload) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      });
      if (resp.ok) return true;
      console.error('Formspree non-OK', resp.status);
    } catch (e) {
      console.error('Formspree forward failed', e?.message);
    }
  }
  return false;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  res.setHeader('Cache-Control', 'no-store');

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const formKey = String(body.form || '');
  if (!FORMS[formKey]) return res.status(400).json({ error: 'unknown_form' });

  // Honeypot: pretend success, forward nothing, never offer the calendar.
  if (body._gotcha) return res.status(200).json({ ok: true, qualified: false, leadToken: null, webmail: false });

  const turnstile = await verifyTurnstile(body.turnstileToken, clientIp(req));
  if (turnstile === 'failed') return res.status(400).json({ error: 'verification_failed' });

  const cleaned = cleanLead(formKey, body);
  if (cleaned.error) return res.status(400).json({ error: cleaned.error, missing: cleaned.missing || [] });
  const { fields } = cleaned;

  const score = scoreLead(fields);
  const webmail = isFreeWebmail(fields.email);
  // Only a verified human may self-book. 'error' = Cloudflare unreachable: keep the lead, no calendar.
  const verified = turnstile === 'ok';
  const canBook = score.qualified && verified;
  const leadToken = canBook
    ? issueLeadToken({
        e: fields.email,
        q: true,
        f: formKey,
        n: fields.name,
        b: fields.business,
        r: fields.revenue,
        c: fields.centers,
        o: fields.org_type,
        ro: fields.role || '',
      })
    : null;
  const bookable = !!leadToken;

  const spec = FORMS[formKey];
  const flags = [];
  if (webmail) flags.push('free webmail');
  if (turnstile !== 'ok') flags.push(`turnstile ${turnstile}`);
  if (score.qualified && !bookable) {
    flags.push(verified ? 'qualified but calendar not offered: LEAD_TOKEN_SECRET not set' : 'qualified but calendar not offered: not verified by Turnstile — book manually');
  }

  const forwarded = await forwardToFormspree(spec.endpoint, {
    _subject: `${score.qualified ? '[QUALIFIED]' : '[REVIEW]'} ${spec.subject} — ${fields.business}`,
    _replyto: fields.email,
    ...fields,
    modalities: Array.isArray(fields.modalities) ? fields.modalities.join(', ') : fields.modalities,
    form: formKey,
    qualified: score.qualified ? 'yes' : 'no',
    qualification_reason: score.reasons.join('; '),
    calendar_offered: bookable ? 'yes' : 'no',
    flags: flags.join('; ') || 'none',
  });
  if (!forwarded) return res.status(502).json({ error: 'forward_failed' });

  return res.status(200).json({ ok: true, qualified: bookable, leadToken, webmail });
}
