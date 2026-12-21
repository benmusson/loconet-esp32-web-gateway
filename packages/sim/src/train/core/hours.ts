/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainHours } from '@loconet-web-gateway/api'

const MINUTES_PER_HOUR = 60
const MINUTES_PER_DAY = 1440

/**
 * The minute of the day of an HH:MM time.
 * @param text The time.
 */
export function clockMinute(text: string): number {
  const [hours, minutes] = text.split(':').map(Number)
  return hours * MINUTES_PER_HOUR + minutes
}

/**
 * A minute of the day as HH:MM.
 * @param minute The minute of the day.
 */
export function clockText(minute: number): string {
  const ofDay = minute % MINUTES_PER_DAY
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(Math.trunc(ofDay / MINUTES_PER_HOUR))}:${pad(ofDay % MINUTES_PER_HOUR)}`
}

/**
 * Whether `minute` falls between opening and closing, which may run past midnight.
 * @param hours The opening hours.
 * @param minute The minute of the day.
 */
export function hoursContain(hours: TrainHours, minute: number): boolean {
  const open = clockMinute(hours.open)
  const close = clockMinute(hours.close)
  if (open <= close) return minute >= open && minute < close
  return minute >= open || minute < close
}
