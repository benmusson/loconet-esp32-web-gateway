/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * A time of day as people read it where they are, such as `5:00 PM` or `17:00`, or an empty
 * string when there is no time.
 * @param value The time as `HH:MM`.
 * @param locale The locale to read it in, or the browser's.
 */
export default function timeText(value: string, locale?: string): string {
  const [hour, minute] = value.split(':').map(Number)
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return ''
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(Date.UTC(1970, 0, 1, hour, minute))
}
