// LeadKit — the shared application-form plumbing.
//
//   useLeadSubmit   posts a form to /api/submit-lead (Turnstile-verified,
//                   scored server-side, forwarded to Formspree) and hands the
//                   result to /thank-you via router state + sessionStorage.
//   Turnstile       Cloudflare Turnstile widget (explicit render).
//   WorkEmailField  email input with a non-blocking free-webmail nudge.
//   readLead        what /thank-you uses to recover the lead.

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { trackFormSubmit, trackFormStart, trackOnce, attributionParams, newSubmissionId } from '../analytics';
import { isFreeWebmail } from '../data/lead-options';

const LEAD_STORAGE_KEY = 'bq_lead';
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';

export function saveLead(lead) {
  try { sessionStorage.setItem(LEAD_STORAGE_KEY, JSON.stringify({ ...lead, savedAt: Date.now() })); } catch (e) { /* private mode */ }
}

/** Router state first, then this tab's sessionStorage. */
export function readLead(locationState) {
  if (locationState && locationState.lead) return locationState.lead;
  try {
    const raw = sessionStorage.getItem(LEAD_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function formToObject(form) {
  const fd = new FormData(form);
  const out = {};
  for (const [k, v] of fd.entries()) {
    if (k === 'cf-turnstile-response') continue;
    if (k === 'modalities') (out.modalities = out.modalities || []).push(v);
    else out[k] = typeof v === 'string' ? v : '';
  }
  return out;
}

const ERROR_TEXT = {
  verification_failed: 'We could not verify the submission. Please try again.',
  missing_fields: 'Please complete the required fields.',
  invalid_email: 'Please check your email address.',
  forward_failed: null, // falls through to the generic message
};
const GENERIC_ERROR = "Something went wrong submitting the form. Please email hello@benefique.com and we'll follow up.";

/**
 * @param formKey  'homepage' | 'contact' | 'radiology-intake' (server-side form spec)
 * @param formId   GA form id
 * @param nextPath where to go after a successful submit
 * @param extra    GA params, also sent with the lead (e.g. intake_ref)
 */
export function useLeadSubmit(formKey, formId, nextPath, extra = {}) {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [turnstileToken, setTurnstileToken] = React.useState('');
  // Script blocked (ad blocker, network): let the lead through unverified.
  // The server forwards it but never offers the calendar.
  const [turnstileUnavailable, setTurnstileUnavailable] = React.useState(false);
  const turnstileReset = React.useRef(null);
  const started = React.useRef(false);
  const inFlight = React.useRef(false);

  const onFocus = () => {
    if (started.current) return;
    started.current = true;
    trackFormStart(formId, extra);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (inFlight.current) return;
    if (SITE_KEY && !turnstileToken && !turnstileUnavailable) {
      setError('Please wait a moment while we verify the form, then submit again.');
      return;
    }
    inFlight.current = true;
    const form = e.currentTarget;
    const submissionId = newSubmissionId();
    trackFormSubmit(formId, { ...extra, submission_id: submissionId })();
    setSubmitting(true);
    setError(null);
    try {
      const fields = formToObject(form);
      const resp = await fetch('/api/submit-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...fields, ...extra, form: formKey, turnstileToken }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        const err = new Error(data.error || `status_${resp.status}`);
        err.code = data.error;
        throw err;
      }
      const lead = {
        qualified: data.qualified === true,
        email: (fields.email || '').trim().toLowerCase(),
        name: fields.name || '',
        business: fields.business || '',
        form: formKey,
        leadToken: data.leadToken || null,
      };
      saveLead(lead);
      // Fired on the server's 200, not on /thank-you mount: a reload or a
      // direct visit to /thank-you is not an application.
      trackOnce(`application_confirmed:${submissionId}`, 'application_confirmed', {
        form_source: formSourceOf(nextPath),
        form_id: formId,
        submission_id: submissionId,
        lead_qualified: lead.qualified ? 'yes' : 'no',
        ...attributionParams(),
        ...extra,
      });
      navigate(nextPath, { state: { lead } });
    } catch (err) {
      inFlight.current = false;
      setSubmitting(false);
      setTurnstileToken('');
      if (turnstileReset.current) turnstileReset.current();
      setError((err.code && ERROR_TEXT[err.code]) || GENERIC_ERROR);
    }
  };

  const turnstileProps = {
    onToken: setTurnstileToken,
    onUnavailable: () => setTurnstileUnavailable(true),
    registerReset: (fn) => { turnstileReset.current = fn; },
  };

  return { onSubmit, onFocus, submitting, error, turnstileProps };
}

function formSourceOf(path) {
  try { return new URLSearchParams(path.split('?')[1] || '').get('form') || 'unknown'; } catch (e) { return 'unknown'; }
}

// ------------------------------------------------------------ Turnstile
let scriptPromise = null;
function loadTurnstile() {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      s.defer = true;
      s.onload = () => resolve(window.turnstile);
      s.onerror = () => { scriptPromise = null; reject(new Error('turnstile load failed')); };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

/** Renders nothing when VITE_TURNSTILE_SITE_KEY is not set (local dev). */
export function Turnstile({ onToken, onUnavailable, registerReset, action }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!SITE_KEY) return undefined;
    let widgetId = null;
    let cancelled = false;
    loadTurnstile()
      .then((ts) => {
        if (cancelled || !ref.current) return;
        widgetId = ts.render(ref.current, {
          sitekey: SITE_KEY,
          action,
          appearance: 'interaction-only',
          callback: (token) => onToken(token),
          'expired-callback': () => onToken(''),
          'error-callback': () => { onToken(''); if (onUnavailable) onUnavailable(); },
        });
        if (registerReset) registerReset(() => { try { ts.reset(widgetId); } catch (e) { /* gone */ } });
      })
      .catch(() => { if (!cancelled && onUnavailable) onUnavailable(); });
    return () => {
      cancelled = true;
      if (widgetId !== null && window.turnstile) { try { window.turnstile.remove(widgetId); } catch (e) { /* gone */ } }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!SITE_KEY) return null;
  return <div ref={ref} className="flex justify-center" />;
}

// ------------------------------------------------------- WorkEmailField
export function WorkEmailField({ className, label = 'Work Email', placeholder = 'you@yourgroup.com', labelClassName }) {
  const [webmail, setWebmail] = React.useState(false);
  return (
    <div>
      <label className={labelClassName || 'block text-sm font-medium text-gray-700 mb-1'}>{label}</label>
      <input
        type="email"
        name="email"
        required
        autoComplete="email"
        placeholder={placeholder}
        className={className}
        onBlur={(e) => setWebmail(isFreeWebmail(e.target.value))}
        onChange={(e) => { if (webmail) setWebmail(isFreeWebmail(e.target.value)); }}
      />
      {webmail && (
        <p className="text-xs text-amber-700 mt-1">
          Using a personal address? A work email helps us match you to your group faster, but this one is fine too.
        </p>
      )}
    </div>
  );
}
