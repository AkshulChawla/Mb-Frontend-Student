/**
 * UI-side formatting for API time values. The API sends ISO-8601 instants
 * with offset (e.g. `2026-03-19T19:00:00+05:30`), calendar dates (`YYYY-MM-DD`)
 * and durations in minutes — never pre-formatted display strings.
 */

const INSTANT_DATE_FORMAT = new Intl.DateTimeFormat(undefined, {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})

const INSTANT_WEEKDAY_DATE_FORMAT = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})

const INSTANT_TIME_FORMAT = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
})

/** `2026-03-05T19:00:00+05:30` → e.g. "March 5, 2026" (viewer's timezone). */
export function formatInstantDate(iso: string): string {
  return INSTANT_DATE_FORMAT.format(new Date(iso))
}

/** `2026-03-19T19:00:00+05:30` → e.g. "Thursday, March 19, 2026". */
export function formatInstantWeekdayDate(iso: string): string {
  return INSTANT_WEEKDAY_DATE_FORMAT.format(new Date(iso))
}

/** `2026-03-19T19:00:00+05:30` → e.g. "7:00 PM" (viewer's timezone). */
export function formatInstantTime(iso: string): string {
  return INSTANT_TIME_FORMAT.format(new Date(iso))
}

/**
 * Calendar date `YYYY-MM-DD` → e.g. "March 19, 2026".
 * Parsed as local date parts so the day never shifts across timezones.
 */
export function formatDateOnly(date: string): string {
  const [year, month, day] = date.split('-').map(Number)
  return INSTANT_DATE_FORMAT.format(new Date(year, month - 1, day))
}

/** Minutes → e.g. "45 min", "1h", "1h 18m". */
export function formatDurationMinutes(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`
  }

  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`
}
