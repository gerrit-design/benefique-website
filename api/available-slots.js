// GET /api/available-slots — live open discovery-call slots from Google Calendar.
// Replaces src/booking-slots.json (baked into the bundle, refreshed once a day).
//
// Scans the next MAX_LOOKAHEAD_BUSINESS_DAYS weekdays and returns the first
// OFFER_DAYS that actually have an opening, so a blocked stretch (travel)
// rolls forward instead of leaving an empty picker. Cached at Vercel's edge
// for 60s; /api/book-slot re-checks the calendar at booking time regardless.

import { calendarClient, busyForDay } from './_lib/google.js';
import { upcomingBusinessDays, openSlotsForDay, OFFER_DAYS, SLOT_MINUTES } from './_lib/booking-rules.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  try {
    const calendar = calendarClient();
    const now = new Date();
    const days = upcomingBusinessDays(now);
    const slots = [];
    let daysWithSlots = 0;
    // Sequential in small batches: stop as soon as we have enough days.
    for (let i = 0; i < days.length && daysWithSlots < OFFER_DAYS; i += 3) {
      const batch = days.slice(i, i + 3);
      const busyLists = await Promise.all(batch.map((d) => busyForDay(calendar, d)));
      for (let j = 0; j < batch.length && daysWithSlots < OFFER_DAYS; j++) {
        const open = openSlotsForDay(batch[j], busyLists[j], now);
        if (open.length) {
          slots.push(...open);
          daysWithSlots++;
        }
      }
    }
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=60');
    return res.status(200).json({ slots, slot_minutes: SLOT_MINUTES, generated_at: now.toISOString() });
  } catch (err) {
    console.error('available-slots error:', err?.message);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ error: 'availability_unavailable', slots: [] });
  }
}
