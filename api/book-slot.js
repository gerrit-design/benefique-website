// POST /api/book-slot — books a 30-minute discovery call on Gerrit's calendar.
//
// Body: { leadToken, email, slot }
// Accepts a booking only when ALL of these hold:
//   - leadToken is valid, unexpired, qualified, and its email matches `email`
//     (the token is only minted by /api/submit-lead after Turnstile + scoring)
//   - the slot passes the ET business-hours / weekday / lead-time rules
//     (api/_lib/booking-rules.js — same rules the picker is built from)
//   - the lead has no other upcoming booking
//   - the slot is free on the live calendar at this moment
// The event id is derived from (email, slot), so a double-click or a second
// tab returns the same booking instead of creating a duplicate.
//
// Env (Production + Preview):
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN (calendar.events)
//   GOOGLE_CALENDAR_OWNER    optional, default 'primary'
//   LEAD_TOKEN_SECRET
//   BOOKING_NOTIFY_FORMSPREE optional, default xlgvzwyo

import crypto from 'node:crypto';
import { calendarClient, busyForDay, CALENDAR_ID } from './_lib/google.js';
import { slotRuleViolation, etParts, overlaps, SLOT_MINUTES, TZ, toEtIso, dateLabel, timeLabel } from './_lib/booking-rules.js';
import { verifyLeadToken, emailKey, isValidEmail } from './_lib/lead.js';

const NOTIFY_FORMSPREE = process.env.BOOKING_NOTIFY_FORMSPREE || 'https://formspree.io/f/xlgvzwyo';

// Awaited (with a timeout): Vercel may freeze the function once the response
// is sent, which would silently drop the "booking failed" alert.
async function notifyByEmail(payload) {
  try {
    await fetch(NOTIFY_FORMSPREE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });
  } catch (e) {
    console.error('Formspree notify failed:', e?.message);
  }
}

function eventIdFor(email, slotIso) {
  // Calendar ids allow base32hex (0-9, a-v); hex is a subset.
  return 'bq' + crypto.createHash('sha256').update(`${email}|${slotIso}`).digest('hex').slice(0, 40);
}

function slotInfo(start) {
  return { iso: toEtIso(start), date: dateLabel(start), display: timeLabel(start) };
}

function meetLinkOf(ev) {
  return ev.hangoutLink || ev.conferenceData?.entryPoints?.find((e) => e.entryPointType === 'video')?.uri || '';
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  res.setHeader('Cache-Control', 'no-store');

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const email = String(body.email || '').trim().toLowerCase();
  const slotRaw = String(body.slot || '').trim();

  const lead = verifyLeadToken(body.leadToken);
  if (!lead || lead.q !== true) return res.status(403).json({ error: 'not_authorized' });
  if (!isValidEmail(email) || email !== lead.e) return res.status(403).json({ error: 'email_mismatch' });

  const start = new Date(slotRaw);
  const violation = slotRuleViolation(start);
  if (violation) return res.status(400).json({ error: violation });
  const end = new Date(start.getTime() + SLOT_MINUTES * 60_000);
  const slot = slotInfo(start);

  let calendar;
  try {
    calendar = calendarClient();
  } catch {
    return res.status(503).json({ error: 'booking_unavailable' });
  }
  const calendarId = CALENDAR_ID();
  const eventId = eventIdFor(email, slot.iso);
  const leadKey = emailKey(email);

  try {
    // 1. Idempotency: this exact booking already exists?
    try {
      const existing = await calendar.events.get({ calendarId, eventId });
      if (existing.data && existing.data.status !== 'cancelled') {
        return res.status(200).json({ ok: true, duplicate: true, eventId, meetLink: meetLinkOf(existing.data), slot });
      }
    } catch (e) {
      const st = e?.code || e?.response?.status;
      if (st !== 404 && st !== 410) throw e;
    }

    // 2. One upcoming call per lead.
    const prior = await calendar.events.list({
      calendarId,
      privateExtendedProperty: [`bq_lead=${leadKey}`],
      timeMin: new Date().toISOString(),
      singleEvents: true,
      maxResults: 5,
    });
    const upcoming = (prior.data.items || []).find((ev) => ev.status !== 'cancelled');
    if (upcoming) {
      const s = new Date(upcoming.start?.dateTime || upcoming.start?.date);
      return res.status(409).json({ error: 'already_booked', slot: slotInfo(s) });
    }

    // 3. Live availability for that exact half hour.
    const p = etParts(start);
    const busy = await busyForDay(calendar, { y: p.year, m: p.month, d: p.day });
    if (overlaps(busy, start.getTime(), end.getTime())) return res.status(409).json({ error: 'slot_taken' });

    // 4. Book. Description is visible to the prospect on their invite: context only, never the score.
    const requestBody = {
      id: eventId,
      summary: `Benefique discovery call — ${lead.b || email}`,
      description: [
        'Booked from benefique.com/thank-you',
        `Name: ${lead.n || ''}`,
        `Organisation: ${lead.b || ''}`,
        lead.ro ? `Role: ${lead.ro}` : null,
        `Type: ${lead.o || ''}`,
        `Centers: ${lead.c || ''}`,
        `Revenue: ${lead.r || ''}`,
        `Form: ${lead.f || ''}`,
      ].filter(Boolean).join('\n'),
      start: { dateTime: start.toISOString(), timeZone: TZ },
      end: { dateTime: end.toISOString(), timeZone: TZ },
      attendees: [{ email, displayName: lead.n || undefined }],
      extendedProperties: { private: { bq_lead: leadKey, bq_source: 'thank-you' } },
      conferenceData: {
        createRequest: { requestId: eventId, conferenceSolutionKey: { type: 'hangoutsMeet' } },
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 60 },
          { method: 'popup', minutes: 10 },
        ],
      },
    };

    let event;
    try {
      event = await calendar.events.insert({ calendarId, conferenceDataVersion: 1, sendUpdates: 'all', requestBody });
    } catch (e) {
      const status = e?.code || e?.response?.status;
      if (status !== 409) throw e;
      // Same id exists: a concurrent request just created it (return it), or it
      // was booked and later deleted (ids stay reserved) — rebook under a fresh id.
      const existing = await calendar.events.get({ calendarId, eventId });
      if (existing.data.status !== 'cancelled') {
        return res.status(200).json({ ok: true, duplicate: true, eventId, meetLink: meetLinkOf(existing.data), slot });
      }
      requestBody.id = eventId + Date.now().toString(32);
      requestBody.conferenceData.createRequest.requestId = requestBody.id;
      event = await calendar.events.insert({ calendarId, conferenceDataVersion: 1, sendUpdates: 'all', requestBody });
    }

    await notifyByEmail({
      _subject: `Auto-booked: discovery call — ${lead.b || email} — ${slot.date} ${slot.display}`,
      email,
      name: lead.n,
      business: lead.b,
      slot: slot.iso,
      original_form: lead.f,
      booking_status: 'auto_booked',
      event_link: event.data.htmlLink || '',
    });

    return res.status(200).json({ ok: true, eventId: event.data.id, meetLink: meetLinkOf(event.data), slot });
  } catch (err) {
    const message = err?.message || 'unknown_error';
    console.error('book-slot error:', message);
    await notifyByEmail({
      _subject: 'BOOKING FAILED — manual action needed',
      email,
      name: lead.n,
      business: lead.b,
      slot: slot.iso,
      original_form: lead.f,
      booking_status: 'auto_book_failed',
      error_message: message.slice(0, 500),
    });
    // Never echo Google's error text to the browser.
    return res.status(500).json({ error: 'booking_failed' });
  }
}
