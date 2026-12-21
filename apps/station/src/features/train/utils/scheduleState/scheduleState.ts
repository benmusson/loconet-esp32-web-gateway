/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus } from '@loconet-web-gateway/api'
import { formatLocalTime, weekdayName } from '@loconet-web-gateway/common'

/**
 * Where the schedule stands, such as `Stops at 9:00 pm` while it runs the train,
 * `Starts Friday at 5:00 pm` while it waits, or `No days enabled`.
 * @param schedule The schedule as the train status reports it.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export default function scheduleState(
  schedule: TrainStatus['schedule'],
  locale?: string
): string {
  if (schedule.stops !== null) {
    return `Stops at ${formatLocalTime(schedule.stops, locale)}`
  }
  if (schedule.starts === null) return 'No days enabled'
  const { day, time } = schedule.starts
  return `Starts ${weekdayName(day)} at ${formatLocalTime(time, locale)}`
}
