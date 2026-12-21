/* SPDX-License-Identifier: GPL-3.0-or-later */
const POSIX_TZ =
  /^([A-Za-z]{3,}|<[^>]+>)([-+]?\d{1,2})(?::(\d{2}))?([A-Za-z]{3,}|<[^>]+>)?/

function utcOffsetText(minutes: number): string {
  const sign = minutes < 0 ? '−' : '+'
  const hours = Math.floor(Math.abs(minutes) / 60)
  const rest = Math.abs(minutes) % 60
  return `UTC${sign}${hours}${rest ? `:${String(rest).padStart(2, '0')}` : ''}`
}

function bare(name: string): string {
  return name.replace(/[<>]/g, '')
}

/**
 * A short label for the gateway's time zone, such as `EST`, `EDT` or `UTC+1`: worked out from how
 * far its local time is from UTC and named from its POSIX TZ string when that matches.
 * @param localTime The gateway's local time as YYYY-MM-DDTHH:MM:SS.
 * @param now The current time in ms since the epoch.
 * @param posixTz The gateway's POSIX TZ string, such as EST5EDT,M3.2.0,M11.1.0, when known.
 */
export default function zoneLabel(
  localTime: string,
  now: number,
  posixTz?: string
): string {
  const local = Date.parse(`${localTime}Z`)
  if (Number.isNaN(local)) return ''
  const offset = Math.round((local - now) / 900_000) * 15
  const match = posixTz ? POSIX_TZ.exec(posixTz) : null
  if (match) {
    const hours = Number(match[2])
    const minutes = Number(match[3] ?? 0)
    const standard = -(hours * 60 + (hours < 0 ? -minutes : minutes))
    if (offset === standard) return bare(match[1])
    if (match[4] && offset === standard + 60) return bare(match[4])
  }
  return utcOffsetText(offset)
}
