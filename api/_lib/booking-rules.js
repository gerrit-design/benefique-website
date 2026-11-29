// Booking rules: one source for /api/available-slots (what we offer) and
// /api/book-slot (what we accept). Ported from scripts/update-booking-slots.py,
// which this replaces. Files under api/_lib are not deployed as routes.
//
// All rules are ET wall-clock rules. A slot is bookable only if ALL hold:
//   - weekday (Mon–Fri) in America/New_York
//   - starts on a SLOT_MINUTES boundary inside [WINDOW_START_HOUR, WINDOW_END_HOUR)
//     and ends by WINDOW_END_HOUR
//   - starts on or after the next calendar day in ET (no same-day bookings)
//   - starts within MAX_LOOKAHEAD_DAYS calendar days
//   - no busy event overlaps it (see busyIntervals for the all-day rule)

export const TZ = 'America/New_York';
export const WINDOW_START_HOUR = 12;
export const WINDOW_END_HOUR = 14;
export const SLOT_MINUTES = 30;
export const OFFER_DAYS = 2; // bookable days shown in the picker
export const MAX_LOOKAHEAD_BUSINESS_DAYS = 10; // how far the picker scans for open days
export const MAX_LOOKAHEAD_DAYS = 21; // hard ceiling the booking API accepts

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const partsFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: TZ,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  weekday: 'short',
});

/** ET wall-clock parts of an instant. */
export function etParts(date) {
  const out = {};
  for (const p of partsFmt.formatToParts(date)) out[p.type] = p.value;
  return {
    year: Number(out.year),
    month: Number(out.month),
    day: Number(out.day),
    hour: Number(out.hour),
    minute: Number(out.minute),
    second: Number(out.second),
    weekday: WEEKDAYS.indexOf(out.weekday),
  };
}

/** Minutes ET is offset from UTC at this instant (e.g. -300 in winter). */
function etOffsetMinutes(date) {
  const p = etParts(date);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((asUtc - Math.floor(date.getTime() / 1000) * 1000) / 60000);
}

/** The instant at which ET wall clock reads y-m-d h:min. */
export function etWallTime(y, m, d, h, min) {
  const guess = Date.UTC(y, m - 1, d, h, min);
  let t = guess - etOffsetMinutes(new Date(guess)) * 60000;
  t = guess - etOffsetMinutes(new Date(t)) * 60000; // settle across a DST edge
  return new Date(t);
}

const pad = (n) => String(n).padStart(2, '0');

/** ISO with the ET offset, e.g. 2026-12-01T12:30:00-05:00 (same shape the old JSON used). */
export function toEtIso(date) {
  const p = etParts(date);
  const off = etOffsetMinutes(date);
  const sign = off <= 0 ? '-' : '+';
  const a = Math.abs(off);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}:00${sign}${pad(Math.floor(a / 60))}:${pad(a % 60)}`;
}

/** Calendar-day ordinal in ET, for "is this tomorrow or later" comparisons. */
function etDayNumber(date) {
  const p = etParts(date);
  return Math.floor(Date.UTC(p.year, p.month - 1, p.day) / 86400000);
}

export function dateLabel(date) {
  return new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric' }).format(date);
}

export function timeLabel(date) {
  return new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).format(date) + ' ET';
}

/**
 * Static rule check (everything except calendar conflicts).
 * Returns null when the slot is allowed, or an error code.
 */
export function slotRuleViolation(start, now = new Date()) {
  if (!(start instanceof Date) || !Number.isFinite(start.getTime())) return 'invalid_slot';
  const p = etParts(start);
  if (p.weekday < 1 || p.weekday > 5) return 'slot_not_weekday';
  if (p.second !== 0 || start.getUTCMilliseconds() !== 0 || p.minute % SLOT_MINUTES !== 0) return 'slot_not_on_boundary';
  const startMin = p.hour * 60 + p.minute;
  if (startMin < WINDOW_START_HOUR * 60 || startMin + SLOT_MINUTES > WINDOW_END_HOUR * 60) return 'slot_outside_hours';
  const dayDiff = etDayNumber(start) - etDayNumber(now);
  if (dayDiff < 1) return 'slot_too_soon';
  if (dayDiff > MAX_LOOKAHEAD_DAYS) return 'slot_too_far_out';
  return null;
}

/** The ET days (as {y,m,d}) the picker scans: next MAX_LOOKAHEAD_BUSINESS_DAYS weekdays after today. */
export function upcomingBusinessDays(now = new Date(), count = MAX_LOOKAHEAD_BUSINESS_DAYS) {
  const out = [];
  const today = etParts(now);
  let cursor = Date.UTC(today.year, today.month - 1, today.day);
  while (out.length < count) {
    cursor += 86400000;
    const d = new Date(cursor);
    const wd = d.getUTCDay();
    if (wd >= 1 && wd <= 5) out.push({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() });
  }
  return out;
}

export function dayWindow({ y, m, d }) {
  return {
    start: etWallTime(y, m, d, WINDOW_START_HOUR, 0),
    end: etWallTime(y, m, d, WINDOW_END_HOUR, 0),
  };
}

/**
 * Busy intervals from Calendar events.list items, clipped to nothing — callers
 * test overlap. Rule kept from the Python script: an ALL-DAY event on the
 * primary calendar (travel, OOO) blocks the whole window even though Google
 * marks all-day events Free by default; a timed event marked Free does not block.
 * This is why we use events.list rather than FreeBusy (FreeBusy treats those
 * all-day events as free, and the refresh token only carries calendar.events).
 */
export function busyIntervals(items, window) {
  const busy = [];
  for (const ev of items || []) {
    if (ev.status === 'cancelled') continue;
    const s = ev.start || {};
    const e = ev.end || {};
    if (s.date && e.date) {
      busy.push([window.start.getTime(), window.end.getTime()]);
    } else if (s.dateTime && e.dateTime) {
      if (ev.transparency === 'transparent') continue;
      // An attendee who declined (e.g. Gerrit declined an invite) is not busy.
      const self = (ev.attendees || []).find((a) => a.self);
      if (self && self.responseStatus === 'declined') continue;
      busy.push([Date.parse(s.dateTime), Date.parse(e.dateTime)]);
    }
  }
  return busy;
}

export function overlaps(busy, startMs, endMs) {
  return busy.some(([bs, be]) => bs < endMs && be > startMs);
}

/** Open slots for one day given its busy list. */
export function openSlotsForDay(day, busy, now = new Date()) {
  const { start, end } = dayWindow(day);
  const out = [];
  for (let t = start.getTime(); t + SLOT_MINUTES * 60000 <= end.getTime(); t += SLOT_MINUTES * 60000) {
    const s = new Date(t);
    if (slotRuleViolation(s, now)) continue;
    if (overlaps(busy, t, t + SLOT_MINUTES * 60000)) continue;
    out.push({
      iso: toEtIso(s),
      date: dateLabel(s),
      display: timeLabel(s),
      day: WEEKDAYS[etParts(s).weekday].toLowerCase(),
    });
  }
  return out;
}
