/* SPDX-License-Identifier: GPL-3.0-or-later */

import { MINUTES_PER_DAY } from '../core/clock.ts'

const SECONDS_PER_HOUR = 3600
const SECONDS_PER_DAY = 86400
const DAYS_PER_WEEK = 7
const LAST_WEEK = 5
const DEFAULT_RULE_SECONDS = 2 * SECONDS_PER_HOUR

interface Rule {
  month: number
  week: number
  day: number
  seconds: number
}

interface TimeZone {
  standard: number
  daylight: number
  start: Rule | null
  end: Rule | null
}

const NAME = '(?:<[^>]+>|[A-Za-z]{3,})'
const OFFSET = '([+-]?\\d{1,3}(?::\\d{1,2}){0,2})'
const ZONE = new RegExp(
  `^${NAME}${OFFSET}(?:${NAME}${OFFSET}?(?:,([^,]+),([^,]+))?)?$`
)
const RULE = new RegExp(`^M(\\d{1,2})\\.([1-5])\\.([0-6])(?:/${OFFSET})?$`)

function seconds(text: string): number {
  const sign = text.startsWith('-') ? -1 : 1
  const [hours, minutes = 0, rest = 0] = text
    .replace(/^[+-]/, '')
    .split(':')
    .map(Number)
  return sign * (hours * SECONDS_PER_HOUR + minutes * 60 + rest)
}

function parseRule(text: string | undefined): Rule | null {
  const match = text === undefined ? null : RULE.exec(text)
  if (!match) return null
  return {
    month: Number(match[1]),
    week: Number(match[2]),
    day: Number(match[3]),
    seconds: match[4] === undefined ? DEFAULT_RULE_SECONDS : seconds(match[4]),
  }
}

function parseTimeZone(text: string): TimeZone {
  const match = ZONE.exec(text)
  if (!match) return { standard: 0, daylight: 0, start: null, end: null }
  const standard = seconds(match[1])
  return {
    standard,
    daylight:
      match[2] === undefined ? standard - SECONDS_PER_HOUR : seconds(match[2]),
    start: parseRule(match[3]),
    end: parseRule(match[4]),
  }
}

function ruleDay(year: number, rule: Rule): number {
  const first = new Date(Date.UTC(year, rule.month - 1, 1)).getUTCDay()
  const days = new Date(Date.UTC(year, rule.month, 0)).getUTCDate()
  let day = 1 + ((rule.day - first + DAYS_PER_WEEK) % DAYS_PER_WEEK)
  day += (rule.week - 1) * DAYS_PER_WEEK
  while (rule.week === LAST_WEEK && day > days) day -= DAYS_PER_WEEK
  return Date.UTC(year, rule.month - 1, day) / 1000
}

function isDaylight(zone: TimeZone, utcSeconds: number): boolean {
  if (!zone.start || !zone.end) return false
  const year = new Date((utcSeconds - zone.standard) * 1000).getUTCFullYear()
  const start = ruleDay(year, zone.start) + zone.start.seconds + zone.standard
  const end = ruleDay(year, zone.end) + zone.end.seconds + zone.daylight
  if (start < end) return utcSeconds >= start && utcSeconds < end
  return utcSeconds >= start || utcSeconds < end
}

function localSeconds(timeZone: string, date: Date): number {
  const zone = parseTimeZone(timeZone)
  const utcSeconds = Math.floor(date.getTime() / 1000)
  const offset = isDaylight(zone, utcSeconds) ? zone.daylight : zone.standard
  return utcSeconds - offset
}

/**
 * The local minute of the day in a POSIX TZ zone, such as `CST6CDT,M3.2.0,M11.1.0`. Rules other
 * than the `Mm.w.d` form are ignored, so those zones keep standard time all year.
 * @param timeZone The POSIX TZ string.
 * @param date The moment.
 */
export function localMinute(timeZone: string, date: Date): number {
  const local = localSeconds(timeZone, date)
  const ofDay = ((local % SECONDS_PER_DAY) + SECONDS_PER_DAY) % SECONDS_PER_DAY
  return Math.floor(ofDay / 60) % MINUTES_PER_DAY
}

/**
 * The local minute of the week from Monday 00:00 in a POSIX TZ zone.
 * @param timeZone The POSIX TZ string.
 * @param date The moment.
 */
export function localWeekMinute(timeZone: string, date: Date): number {
  const sunday = new Date(localSeconds(timeZone, date) * 1000).getUTCDay()
  const fromMonday = (sunday + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK
  return fromMonday * MINUTES_PER_DAY + localMinute(timeZone, date)
}

/**
 * The local date and time in a POSIX TZ zone as YYYY-MM-DDTHH:MM:SS.
 * @param timeZone The POSIX TZ string.
 * @param date The moment.
 */
export const localIsoTime = (timeZone: string, date: Date) =>
  new Date(localSeconds(timeZone, date) * 1000).toISOString().slice(0, 19)
