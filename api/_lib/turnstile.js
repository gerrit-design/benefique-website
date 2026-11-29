// Cloudflare Turnstile server-side verification.
// Env: TURNSTILE_SECRET_KEY. Preview uses Cloudflare's always-pass test secret
// (1x0000000000000000000000000000000AA) paired with the test site key.

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Returns 'ok' | 'failed' (token present but rejected) | 'missing' | 'not_configured' | 'error'. */
export async function verifyTurnstile(token, remoteip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return 'not_configured';
  if (!token) return 'missing';
  if (typeof token !== 'string' || token.length > 2048) return 'failed';
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (remoteip) body.set('remoteip', remoteip);
    const resp = await fetch(VERIFY_URL, { method: 'POST', body, signal: AbortSignal.timeout(5000) });
    const data = await resp.json();
    return data.success ? 'ok' : 'failed';
  } catch {
    return 'error';
  }
}

export function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  return (Array.isArray(fwd) ? fwd[0] : String(fwd || '')).split(',')[0].trim() || undefined;
}
