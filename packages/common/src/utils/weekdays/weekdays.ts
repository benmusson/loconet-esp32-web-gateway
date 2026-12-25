/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Weekday } from '@loconet-web-gateway/api'

const IN_ORDER: Record<Weekday, true> = {
  monday: true,
  tuesday: true,
  wednesday: true,
  thursday: true,
  friday: true,
  saturday: true,
  sunday: true,
}

/** Every day of the schema's Weekday from Monday, in the order the schedule lists them. */
const WEEKDAYS = Object.keys(IN_ORDER) as readonly Weekday[]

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
