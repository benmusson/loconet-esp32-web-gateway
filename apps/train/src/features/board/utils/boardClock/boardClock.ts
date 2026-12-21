/* SPDX-License-Identifier: GPL-3.0-or-later */
import { formatLocalTime } from '@loconet-web-gateway/common'

export interface BoardClock {
  digits: string
  half: string | null
}

/**
 * A time split for a departure board: the digits for the flaps and `am` or `pm` in small print
 * where the locale uses a 12-hour clock.
 * @param date The time.
 * @param locale A BCP 47 locale; the browser's when left out.
 */
export default function boardClock(date: Date, locale?: string): BoardClock {
  const [digits, half] = formatLocalTime(date, locale).split(' ')
  return { digits, half: half ?? null }
}
