/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * A date and time as the gateway gives it, written the way the browser's locale writes dates,
 * such as `Dec 20, 2026, 5:13 AM`; the text itself when it is not a date.
 * @param text A date and time, such as `2026-12-20T05:13:22` or `Dec 20 2026 08:00:00`.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export default function formatDateTime(text: string, locale?: string): string {
  const time = Date.parse(text)
  if (Number.isNaN(time)) return text
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(time)
}
