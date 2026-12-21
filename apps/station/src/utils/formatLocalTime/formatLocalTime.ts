/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * A time of day as people read it where they live, such as `5 pm` in the US or `17:00` in the UK.
 * Whole hours leave out the minutes where the locale uses a 12-hour clock.
 * @param time The time as HH:MM.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export default function formatLocalTime(time: string, locale?: string): string {
  const [hours, minutes] = time.split(':').map(Number)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time
  const date = new Date(2000, 0, 1, hours, minutes)
  const twelveHour =
    new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions()
      .hour12 ?? false
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: twelveHour && minutes === 0 ? undefined : '2-digit',
  })
    .format(date)
    .replace(/\s?([AP])M$/i, (_, half: string) => ` ${half.toLowerCase()}m`)
}
