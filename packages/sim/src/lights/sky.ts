/* SPDX-License-Identifier: GPL-3.0-or-later */

import { localIsoTime, localMinute } from '../train/timeZone.ts'
import type { LightsSetup, MomentsClock } from './core/index.ts'
import { sunDay, sunset } from './core/index.ts'

const MS_PER_MINUTE = 60_000
const MS_PER_DAY = 86_400_000

/** Where the moments read the time and the weather. */
export interface SkyOptions {
  now: () => number
  date: () => Date | null
  timeZone: () => string
  cloudCover: number | null
}

/**
 * The clocks and the sky for the moments, as the gateway reads them: the uptime, the local date
 * and minute in the train's time zone, today's sunset at the village, and a made-up cloud cover
 * in place of Open-Meteo.
 * @param options Where the time and the weather come from.
 */
export const createSky =
  ({ now, date, timeZone, cloudCover }: SkyOptions) =>
  (setup: LightsSetup): MomentsClock => {
    const at = date()
    if (at === null) {
      return {
        nowMs: now(),
        known: false,
        day: 0,
        minute: 0,
        sunset: null,
        cloudCover: null,
      }
    }
    const zone = timeZone()
    const [year, month, day] = localIsoTime(zone, at)
      .slice(0, 10)
      .split('-')
      .map(Number)
    const today = sunDay(year, month, day)
    const { location } = setup
    const utc = location
      ? sunset(today, location.latitude, location.longitude)
      : null
    const local =
      utc === null
        ? null
        : localMinute(zone, new Date(today * MS_PER_DAY + utc * MS_PER_MINUTE))
    return {
      nowMs: now(),
      known: true,
      day: today,
      minute: localMinute(zone, at),
      sunset: local,
      cloudCover: location && setup.moments.dusk.weather ? cloudCover : null,
    }
  }
