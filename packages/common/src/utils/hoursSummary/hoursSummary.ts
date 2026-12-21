/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainHours } from '@loconet-web-gateway/api'

import formatLocalTime from '../formatLocalTime'
import WEEKDAYS, { weekdayName } from '../weekdays'

const ALL_DAYS = 7

/**
 * The week's opening hours in a line, such as `5:00 pm to 9:00 pm every day`,
 * `Fri, Sat 5:00 pm to 9:00 pm`, or `Hours vary by day`.
 * @param hours The opening hours.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export default function hoursSummary(
  hours: TrainHours,
  locale?: string
): string {
  const open = WEEKDAYS.flatMap((day, index) =>
    hours.days[index]?.enabled ? [{ day, ...hours.days[index] }] : []
  )
  if (open.length === 0) return 'No days on'
  const [first] = open
  const same = open.every(
    (day) => day.open === first.open && day.close === first.close
  )
  if (!same) return 'Hours vary by day'
  const times = `${formatLocalTime(first.open, locale)} to ${formatLocalTime(first.close, locale)}`
  if (open.length === ALL_DAYS) return `${times} every day`
  return `${open.map((day) => weekdayName(day.day, true)).join(', ')} ${times}`
}
