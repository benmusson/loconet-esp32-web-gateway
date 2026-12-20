import type { TrainHours } from '@loconet-gateway/api'

import formatClock from '../formatClock'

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
  const open = formatClock(hours.open, locale)
  const closedForToday =
    time !== null && hours.open <= hours.close && time >= hours.close
  return closedForToday ? `Opens tomorrow at ${open}` : `Opens ${open}`
}

/**
 * When the station closes, such as `Closes 9:00 pm`.
 * @param hours The opening hours.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export function closesText(hours: TrainHours, locale?: string): string {
  return `Closes ${formatClock(hours.close, locale)}`
}

/**
 * The opening hours in a line, such as `Open 5:00 pm to 9:00 pm`.
 * @param hours The opening hours.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export default function hoursText(hours: TrainHours, locale?: string): string {
  if (!hours.enabled) return 'No opening hours'
  return `Open ${formatClock(hours.open, locale)} to ${formatClock(hours.close, locale)}`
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
  return open ? closesText(hours, locale) : opensText(hours, time, locale)
}
