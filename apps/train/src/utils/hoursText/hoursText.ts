/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainHours } from '@loconet-web-gateway/api'
import { formatLocalTime } from '@loconet-web-gateway/common'

/**
 * When the station next opens, such as `Opens 5:00 pm` or `Opens tomorrow at 5:00 pm`.
 * @param hours The opening hours.
 * @param time The gateway's local time as HH:MM, or null when unknown.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export function opensText(
  hours: TrainHours,
  time: string | null,
  locale?: string
): string {
  const open = formatLocalTime(hours.open, locale)
  const closedForToday =
    time !== null && hours.open <= hours.close && time >= hours.close
  return closedForToday ? `Opens tomorrow at ${open}` : `Opens ${open}`
}

/**
 * The opening hours in a line, such as `Open 5:00 pm to 9:00 pm`.
 * @param hours The opening hours.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export default function hoursText(hours: TrainHours, locale?: string): string {
  if (!hours.enabled) return 'No opening hours'
  return `Open ${formatLocalTime(hours.open, locale)} to ${formatLocalTime(hours.close, locale)}`
}

/**
 * The opening hours as they matter now: `Closes 9:00 pm` while open, otherwise when it opens, or
 * null without opening hours.
 * @param hours The opening hours.
 * @param open Whether the station is open now, as the gateway reports.
 * @param time The gateway's local time as HH:MM, or null when unknown.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export function hoursNowText(
  hours: TrainHours,
  open: boolean,
  time: string | null,
  locale?: string
): string | null {
  if (!hours.enabled) return null
  return open
    ? `Closes ${formatLocalTime(hours.close, locale)}`
    : opensText(hours, time, locale)
}

/**
 * When the next show starts, for a closed station: `Next show 5:00 pm`, or
 * `Next show tomorrow at 5:00 pm` once today's has ended.
 * @param hours The opening hours.
 * @param time The gateway's local time as HH:MM, or null when unknown.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export function nextShowText(
  hours: TrainHours,
  time: string | null,
  locale?: string
): string {
  return opensText(hours, time, locale).replace(/^Opens/, 'Next show')
}
