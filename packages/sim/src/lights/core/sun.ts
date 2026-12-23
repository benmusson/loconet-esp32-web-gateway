/* SPDX-License-Identifier: GPL-3.0-or-later */

import { MINUTES_PER_DAY } from '../../core/clock.ts'

const J2000 = 2451545
const UNIX_EPOCH_JD = 2440587.5
const J2000_UNIX_DAY = 10957
const MS_PER_DAY = 86_400_000
const TILT = 23.4397
const HORIZON = -0.833

const radians = (degrees: number) => (degrees * Math.PI) / 180
const turn = (degrees: number) => ((degrees % 360) + 360) % 360

/**
 * Days since 1970-01-01 of a date.
 * @param year The year.
 * @param month 1 to 12.
 * @param day The day of the month.
 */
export const sunDay = (year: number, month: number, day: number) =>
  Date.UTC(year, month - 1, day) / MS_PER_DAY

/**
 * When the sun sets on a day at a place, within about a minute, like the firmware's lights_sun_set.
 * @param day Days since 1970-01-01.
 * @param latitude Hundredths of a degree, north positive.
 * @param longitude Hundredths of a degree, east positive.
 * @returns Minutes from 00:00 UTC that day, or null when the sun stays up or down all day.
 */
export function sunset(
  day: number,
  latitude: number,
  longitude: number
): number | null {
  const solarDay = day - J2000_UNIX_DAY - longitude / 100 / 360
  const anomaly = radians(turn(357.5291 + 0.98560028 * solarDay))
  const center =
    1.9148 * Math.sin(anomaly) +
    0.02 * Math.sin(2 * anomaly) +
    0.0003 * Math.sin(3 * anomaly)
  const ecliptic = radians(
    turn((anomaly * 180) / Math.PI + center + 180 + 102.9372)
  )
  const transit =
    J2000 +
    solarDay +
    0.0053 * Math.sin(anomaly) -
    0.0069 * Math.sin(2 * ecliptic)
  const declination = Math.asin(Math.sin(ecliptic) * Math.sin(radians(TILT)))
  const place = radians(latitude / 100)
  const hourAngle =
    (Math.sin(radians(HORIZON)) - Math.sin(place) * Math.sin(declination)) /
    (Math.cos(place) * Math.cos(declination))
  if (hourAngle < -1 || hourAngle > 1) return null
  const set = transit + Math.acos(hourAngle) / (2 * Math.PI)
  return Math.round((set - (day + UNIX_EPOCH_JD)) * MINUTES_PER_DAY)
}
