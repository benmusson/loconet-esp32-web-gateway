/* SPDX-License-Identifier: GPL-3.0-or-later */
function asDate(time: string | Date): Date | null {
  if (time instanceof Date) return time
  const [hours, minutes] = time.split(':').map(Number)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null
  return new Date(2000, 0, 1, hours, minutes)
}

/**
 * A time of day as people read it where they live, such as `5:00 pm` in the US or `17:00` in
 * the UK.
 * @param time A time as HH:MM, or a date.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export default function formatLocalTime(
  time: string | Date,
  locale?: string
): string {
  const date = asDate(time)
  if (date === null) return String(time)
  return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' })
    .format(date)
    .replace(/\s?([AP])M$/i, (_, half: string) => ` ${half.toLowerCase()}m`)
}
