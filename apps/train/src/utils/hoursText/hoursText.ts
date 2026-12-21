/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainHours, TrainStatus } from '@loconet-web-gateway/api'
import {
  formatLocalTime,
  hoursSummary,
  WEEKDAYS,
  weekdayName,
} from '@loconet-web-gateway/common'

/** What the gateway says of its hours and clock. */
export type HoursNow = Pick<TrainStatus, 'hours' | 'day' | 'time'>

const DAYS_PER_WEEK = 7

function daysAhead(
  train: HoursNow,
  opens: NonNullable<HoursNow['hours']['opens']>
) {
  if (train.day === null) return 0
  const ahead =
    (WEEKDAYS.indexOf(opens.day) -
      WEEKDAYS.indexOf(train.day) +
      DAYS_PER_WEEK) %
    DAYS_PER_WEEK
  const laterToday = train.time !== null && opens.time > train.time
  return ahead === 0 && !laterToday ? DAYS_PER_WEEK : ahead
}

/**
 * When the station next opens, as the gateway reports it: `Opens 5:00 pm`,
 * `Opens tomorrow at 5:00 pm`, `Opens Friday at 5:00 pm` or `Opens next Friday at 5:00 pm`.
 * @param train The gateway's hours and clock.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export function opensText(train: HoursNow, locale?: string): string {
  const { opens } = train.hours
  if (opens === null) return 'Closed every day'
  const time = formatLocalTime(opens.time, locale)
  const ahead = daysAhead(train, opens)
  const day = weekdayName(opens.day)
  if (ahead === 0) return `Opens ${time}`
  if (ahead === 1) return `Opens tomorrow at ${time}`
  if (ahead === DAYS_PER_WEEK) return `Opens next ${day} at ${time}`
  return `Opens ${day} at ${time}`
}

/**
 * The week's opening hours in a line, such as `5:00 pm to 9:00 pm every day`.
 * @param hours The opening hours.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export default function hoursText(hours: TrainHours, locale?: string): string {
  if (!hours.enabled) return 'No opening hours'
  return hoursSummary(hours, locale)
}

/**
 * The opening hours as they matter now: `Closes 9:00 pm` while open, otherwise when it opens;
 * `Clock not set` while the gateway can't tell, and null without opening hours.
 * @param hours The opening hours.
 * @param train The gateway's hours and clock.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export function hoursNowText(
  hours: TrainHours,
  train: HoursNow,
  locale?: string
): string | null {
  if (!hours.enabled) return null
  if (!train.hours.scheduled) return 'Clock not set'
  const { closes } = train.hours
  if (closes !== null) return `Closes ${formatLocalTime(closes, locale)}`
  return opensText(train, locale)
}

/**
 * When the next show starts, for a closed station: `Next show 5:00 pm`,
 * `Next show tomorrow at 5:00 pm` or `Next show Friday at 5:00 pm`.
 * @param train The gateway's hours and clock.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export function nextShowText(train: HoursNow, locale?: string): string {
  return opensText(train, locale)
    .replace(/^Opens/, 'Next show')
    .replace(/^Closed every day$/, 'No shows planned')
}
