/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ClockSource, GatewayClock } from '@loconet-web-gateway/api'
import { formatLocalTime } from '@loconet-web-gateway/common'

/** The gateway's clock in words. */
export interface ClockReading {
  time: string
  source: string
}

const SOURCES: Record<ClockSource, string> = {
  network: 'Network time',
  manual: 'A phone',
  unset: 'Not set',
}

function dayAndTime(time: string, locale?: string): string {
  const date = new Date(`${time}Z`)
  const day = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(date)
  return `${day} ${formatLocalTime(time.slice(11, 16), locale)}`
}

/**
 * The gateway's time with its day, such as `Fri 5:42 pm`, and how its clock was set.
 * @param clock The clock, as the gateway reports it.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export default function clockReading(
  clock: Pick<GatewayClock, 'time' | 'source'>,
  locale?: string
): ClockReading {
  return {
    time: clock.time === null ? 'Not set' : dayAndTime(clock.time, locale),
    source: SOURCES[clock.source],
  }
}
