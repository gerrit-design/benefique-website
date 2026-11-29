// Google Calendar client + event queries shared by the booking endpoints.
//
// Env (Production + Preview):
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN  (calendar.events scope)
//   GOOGLE_CALENDAR_OWNER  optional, default 'primary'

import { google } from 'googleapis';
import { busyIntervals, dayWindow } from './booking-rules.js';

export const CALENDAR_ID = () => process.env.GOOGLE_CALENDAR_OWNER || 'primary';

export function calendarClient() {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REFRESH_TOKEN) {
    const err = new Error('calendar_not_configured');
    err.code = 'calendar_not_configured';
    throw err;
  }
  const auth = new google.auth.OAuth2(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET);
  auth.setCredentials({ refresh_token: GOOGLE_REFRESH_TOKEN });
  return google.calendar({ version: 'v3', auth });
}

/** Busy intervals inside one day's booking window. */
export async function busyForDay(calendar, day) {
  const window = dayWindow(day);
  const resp = await calendar.events.list({
    calendarId: CALENDAR_ID(),
    timeMin: window.start.toISOString(),
    timeMax: window.end.toISOString(),
    singleEvents: true,
    orderBy: 'startTime',
    maxResults: 100,
  });
  return busyIntervals(resp.data.items, window);
}
