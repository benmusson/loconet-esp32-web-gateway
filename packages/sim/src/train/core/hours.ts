/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainHours, TrainStatus, Weekday } from '@loconet-web-gateway/api'

const MINUTES_PER_HOUR = 60
const MINUTES_PER_DAY = 1440
const DAYS_PER_WEEK = 7
const MINUTES_PER_WEEK = MINUTES_PER_DAY * DAYS_PER_WEEK

/** The days of the week from Monday, as the hours list them. */
export const WEEKDAYS: readonly Weekday[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]

/**
 * The minute of the day of an HH:MM time.
 * @param text The time.
 */
export function clockMinute(text: string): number {
  const [hours, minutes] = text.split(':').map(Number)
  return hours * MINUTES_PER_HOUR + minutes
}

/**
 * A minute of the day, or of the week, as HH:MM.
 * @param minute The minute.
 */
export function clockText(minute: number): string {
  const ofDay = minute % MINUTES_PER_DAY
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(Math.trunc(ofDay / MINUTES_PER_HOUR))}:${pad(ofDay % MINUTES_PER_HOUR)}`
}

/**
 * The minute of the week, from Monday 00:00.
 * @param day The day, 0 for Monday.
 * @param minuteOfDay The minute of that day.
 */
export const weekMinute = (day: number, minuteOfDay: number) =>
  day * MINUTES_PER_DAY + minuteOfDay

/**
 * The day of the week of a minute of the week.
 * @param minute The minute of the week.
 */
export const weekdayOf = (minute: number): Weekday =>
  WEEKDAYS[Math.trunc(minute / MINUTES_PER_DAY)]

function dayHolds(hours: TrainHours, day: number, minute: number): boolean {
  const { enabled, open, close } = hours.days[day]
  if (!enabled) return false
  const opens = weekMinute(day, clockMinute(open))
  const closesOfDay = weekMinute(day, clockMinute(close))
  const closes =
    closesOfDay < opens ? closesOfDay + MINUTES_PER_DAY : closesOfDay
  const nextWeek = minute + MINUTES_PER_WEEK
  return (
    (minute >= opens && minute < closes) ||
    (nextWeek >= opens && nextWeek < closes)
  )
}

/**
 * The day, 0 for Monday, whose opening holds `minute` of the week, or null. A day closing before
 * it opens runs past midnight into the next day, and Sunday's into Monday.
 * @param hours The opening hours.
 * @param minute The minute of the week.
 */
export function dayOpen(hours: TrainHours, minute: number): number | null {
  for (let day = 0; day < DAYS_PER_WEEK; day++) {
    if (dayHolds(hours, day, minute)) return day
  }
  return null
}

/**
 * The minute of the week of the next opening after `minute`, or null with no day on.
 * @param hours The opening hours.
 * @param minute The minute of the week.
 */
export function nextOpen(hours: TrainHours, minute: number): number | null {
  const today = Math.trunc(minute / MINUTES_PER_DAY)
  for (let ahead = 0; ahead <= DAYS_PER_WEEK; ahead++) {
    const day = hours.days[(today + ahead) % DAYS_PER_WEEK]
    const opens = weekMinute(today + ahead, clockMinute(day.open))
    if (day.enabled && opens > minute) return opens % MINUTES_PER_WEEK
  }
  return null
}

/**
 * The hours as the status reports them: whether they apply and are open, when the current
 * opening closes, or when the next one starts.
 * @param hours The opening hours.
 * @param known Whether the hours are on and the time is known.
 * @param minute The minute of the week, or null.
 */
export function hoursView(
  hours: TrainHours,
  known: boolean,
  minute: number | null
): TrainStatus['hours'] {
  if (!known || minute === null) {
    return { scheduled: false, open: false, opens: null, closes: null }
  }
  const day = dayOpen(hours, minute)
  const next = day === null ? nextOpen(hours, minute) : null
  return {
    scheduled: true,
    open: day !== null,
    opens:
      next === null ? null : { day: weekdayOf(next), time: clockText(next) },
    closes: day === null ? null : hours.days[day].close,
  }
}
