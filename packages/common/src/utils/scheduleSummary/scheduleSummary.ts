/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainSchedule } from '@loconet-web-gateway/api'

import formatLocalTime from '../formatLocalTime'
import WEEKDAYS, { weekdayName } from '../weekdays'

const ALL_DAYS = 7

/**
 * The week's schedule in a line, such as `5:00 pm to 9:00 pm every day`,
 * `Fri, Sat 5:00 pm to 9:00 pm`, or `Times vary by day`.
 * @param schedule The schedule.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export default function scheduleSummary(
  schedule: TrainSchedule,
  locale?: string
): string {
  const enabled = WEEKDAYS.flatMap((day, index) =>
    schedule.days[index]?.enabled ? [{ day, ...schedule.days[index] }] : []
  )
  if (enabled.length === 0) return 'No days enabled'
  const [first] = enabled
  const same = enabled.every(
    (day) => day.start === first.start && day.stop === first.stop
  )
  if (!same) return 'Times vary by day'
  const times = `${formatLocalTime(first.start, locale)} to ${formatLocalTime(first.stop, locale)}`
  if (enabled.length === ALL_DAYS) return `${times} every day`
  return `${enabled.map((day) => weekdayName(day.day, true)).join(', ')} ${times}`
}
