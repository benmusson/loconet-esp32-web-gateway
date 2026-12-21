/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainSchedule, TrainStatus } from '@loconet-web-gateway/api'
import {
  formatLocalTime,
  scheduleSummary,
  WEEKDAYS,
  weekdayName,
} from '@loconet-web-gateway/common'

/** What the gateway says of its schedule and clock. */
export type ScheduleNow = Pick<TrainStatus, 'schedule' | 'day' | 'time'>

const DAYS_PER_WEEK = 7

function daysAhead(
  train: ScheduleNow,
  starts: NonNullable<ScheduleNow['schedule']['starts']>
) {
  if (train.day === null) return 0
  const ahead =
    (WEEKDAYS.indexOf(starts.day) -
      WEEKDAYS.indexOf(train.day) +
      DAYS_PER_WEEK) %
    DAYS_PER_WEEK
  const laterToday = train.time !== null && starts.time > train.time
  return ahead === 0 && !laterToday ? DAYS_PER_WEEK : ahead
}

/**
 * When the train next starts on the schedule, as the gateway reports it: `Starts at 5:00 pm`,
 * `Starts tomorrow at 5:00 pm`, `Starts Friday at 5:00 pm` or `Starts next Friday at 5:00 pm`.
 * @param train The gateway's schedule and clock.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export function startsText(train: ScheduleNow, locale?: string): string {
  const { starts } = train.schedule
  if (starts === null) return 'No days enabled'
  const time = formatLocalTime(starts.time, locale)
  const ahead = daysAhead(train, starts)
  const day = weekdayName(starts.day)
  if (ahead === 0) return `Starts at ${time}`
  if (ahead === 1) return `Starts tomorrow at ${time}`
  if (ahead === DAYS_PER_WEEK) return `Starts next ${day} at ${time}`
  return `Starts ${day} at ${time}`
}

/**
 * The week's schedule in a line, such as `5:00 pm to 9:00 pm every day`.
 * @param schedule The schedule.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export default function scheduleText(
  schedule: TrainSchedule,
  locale?: string
): string {
  if (!schedule.enabled) return 'Schedule off'
  return scheduleSummary(schedule, locale)
}

/**
 * The schedule as it matters now: `Stops at 9:00 pm` while it runs, otherwise when it starts;
 * `Clock not set` while the gateway can't tell, and null with the schedule off.
 * @param schedule The schedule.
 * @param train The gateway's schedule and clock.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export function scheduleNowText(
  schedule: TrainSchedule,
  train: ScheduleNow,
  locale?: string
): string | null {
  if (!schedule.enabled) return null
  if (!train.schedule.enabled) return 'Clock not set'
  const { stops } = train.schedule
  if (stops !== null) return `Stops at ${formatLocalTime(stops, locale)}`
  return startsText(train, locale)
}
