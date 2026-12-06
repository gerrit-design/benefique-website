// lead-options.js — option labels shared by the application forms (browser)
// and /api/submit-lead (server scoring). The server scores on these exact
// strings, so change them here and nowhere else.

export const CENTER_OPTIONS = ['1', '2–3', '4–6', '7+'];

export const ORG_TYPES = [
  'Multi-center imaging / radiology group',
  'Single-site imaging center',
  'Multi-center healthcare group (non-imaging)',
  'Single-location medical practice',
  'Non-healthcare business',
];

export const ROLE_OPTIONS = [
  'CEO / Owner',
  'CFO',
  'COO / Operations',
  'Medical Director',
  'Radiologist / Partner',
  'Controller / Finance',
  'Other',
];

export const EXPLORING_TIMING = 'Exploring — no fixed timeline';

export const FREE_WEBMAIL_DOMAINS = [
  'gmail.com', 'googlemail.com', 'yahoo.com', 'ymail.com', 'rocketmail.com', 'hotmail.com',
  'outlook.com', 'live.com', 'msn.com', 'aol.com', 'icloud.com', 'me.com', 'mac.com',
  'protonmail.com', 'proton.me', 'pm.me', 'gmx.com', 'gmx.us', 'mail.com', 'zoho.com',
  'yandex.com', 'comcast.net', 'att.net', 'bellsouth.net', 'verizon.net', 'sbcglobal.net',
  'cox.net', 'charter.net', 'earthlink.net', 'hey.com', 'fastmail.com',
];

export function isFreeWebmail(email) {
  const domain = String(email || '').split('@')[1]?.toLowerCase().trim();
  return !!domain && FREE_WEBMAIL_DOMAINS.includes(domain);
}
