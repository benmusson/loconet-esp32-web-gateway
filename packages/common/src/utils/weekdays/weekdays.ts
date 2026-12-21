/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Weekday } from '@loconet-web-gateway/api'

/** The days of the week from Monday, in the order the opening hours list them. */
const WEEKDAYS: readonly Weekday[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]

/**
 * A day's name for people, such as `Friday`, or `Fri` when short.
 * @param day The day.
 * @param short Whether to give the first three letters only.
 */
export function weekdayName(day: Weekday, short = false): string {
  const name = day.charAt(0).toUpperCase() + day.slice(1)
  return short ? name.slice(0, 3) : name
}

export default WEEKDAYS
