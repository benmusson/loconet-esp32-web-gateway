/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  TrainSchedule,
  TrainStatus,
  Weekday,
} from '@loconet-web-gateway/api'

const MINUTES_PER_HOUR = 60
const MINUTES_PER_DAY = 1440
const DAYS_PER_WEEK = 7
const MINUTES_PER_WEEK = MINUTES_PER_DAY * DAYS_PER_WEEK

/** The days of the week from Monday, as the schedule lists them. */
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

function dayHolds(
  schedule: TrainSchedule,
  day: number,
  minute: number
): boolean {
  const { enabled, start, stop } = schedule.days[day]
  if (!enabled) return false
  const starts = weekMinute(day, clockMinute(start))
  const stopsOfDay = weekMinute(day, clockMinute(stop))
  const stops = stopsOfDay < starts ? stopsOfDay + MINUTES_PER_DAY : stopsOfDay
  const nextWeek = minute + MINUTES_PER_WEEK
  return (
    (minute >= starts && minute < stops) ||
    (nextWeek >= starts && nextWeek < stops)
  )
}

/**
 * The day, 0 for Monday, whose start to stop window holds `minute` of the week, or null. A day
 * that stops before it starts runs past midnight into the next day, and Sunday's into Monday.
 * @param schedule The schedule.
 * @param minute The minute of the week.
 */
export function activeDay(
  schedule: TrainSchedule,
  minute: number
): number | null {
  for (let day = 0; day < DAYS_PER_WEEK; day++) {
    if (dayHolds(schedule, day, minute)) return day
  }
  return null
}

/**
 * The minute of the week of the next start after `minute`, or null with no day enabled.
 * @param schedule The schedule.
 * @param minute The minute of the week.
 */
export function nextStart(
  schedule: TrainSchedule,
  minute: number
): number | null {
  const today = Math.trunc(minute / MINUTES_PER_DAY)
  for (let ahead = 0; ahead <= DAYS_PER_WEEK; ahead++) {
    const day = schedule.days[(today + ahead) % DAYS_PER_WEEK]
    const starts = weekMinute(today + ahead, clockMinute(day.start))
    if (day.enabled && starts > minute) return starts % MINUTES_PER_WEEK
  }
  return null
}

/**
 * The schedule as the status reports it, as the firmware's api_map_schedule does: whether it applies, whether it was
 * active at the last tick, when the active window stops, or when the next one starts.
 * @param schedule The schedule.
 * @param known Whether the schedule is on and the time is known.
 * @param active Whether a window held the minute at the last tick.
 * @param minute The minute of the week, or null.
 */
export function scheduleView(
  schedule: TrainSchedule,
  known: boolean,
  active: boolean,
  minute: number | null
): TrainStatus['schedule'] {
  if (!known || minute === null) {
    return { enabled: known, active, starts: null, stops: null }
  }
  const day = activeDay(schedule, minute)
  const next = day === null ? nextStart(schedule, minute) : null
  return {
    enabled: true,
    active,
    starts:
      next === null ? null : { day: weekdayOf(next), time: clockText(next) },
    stops: day === null ? null : schedule.days[day].stop,
  }
}
