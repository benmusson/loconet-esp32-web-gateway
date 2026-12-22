/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  LightsSky,
  TrainConfig,
  TrainSchedule,
  VillageBuilding,
} from '@loconet-web-gateway/api'
import { formatLocalTime } from '@loconet-web-gateway/common'

const SUNDAY_FIRST_TO_MONDAY_FIRST = 6
const WEEK = 7

/**
 * The train in a few words, such as `No. 2 · top speed 80`.
 * @param config The train settings.
 */
export const trainSummary = ({ train }: TrainConfig) =>
  `No. ${train.address} · top speed ${train.speed_limit}`

/**
 * How long the train waits at stations, such as `Waits 15–45 s`.
 * @param config The train settings.
 */
export const timetableSummary = ({ timetable }: TrainConfig) =>
  `Waits ${timetable.dwell_min_s}–${timetable.dwell_max_s} s`

/**
 * Today's running times, such as `Today 5:00–9:00 pm`, or `Off` when the schedule or today is off.
 * @param schedule The schedule.
 * @param today The date to read the weekday from.
 */
export function scheduleSummary(schedule: TrainSchedule, today: Date): string {
  const index = (today.getDay() + SUNDAY_FIRST_TO_MONDAY_FIRST) % WEEK
  const day = schedule.days[index]
  if (!schedule.enabled || !day?.enabled) return 'Off'
  return `Today ${timeSpan(formatLocalTime(day.start), formatLocalTime(day.stop))}`
}

const HALF_DAY = /\s(\S+)$/

function timeSpan(start: string, stop: string): string {
  const half = HALF_DAY.exec(start)?.[1]
  const shared = half !== undefined && HALF_DAY.exec(stop)?.[1] === half
  return `${shared ? start.replace(HALF_DAY, '') : start}–${stop}`
}

/**
 * How many places and stations there are, such as `6 places, 2 stations`.
 * @param config The train settings.
 */
export function placesSummary({ zones }: TrainConfig): string {
  const stations = zones.filter((zone) => zone.station).length
  return `${zones.length} ${zones.length === 1 ? 'place' : 'places'}, ${stations} ${stations === 1 ? 'station' : 'stations'}`
}

/**
 * How many buildings the village has, such as `24 buildings`.
 * @param buildings The village's buildings.
 */
export const buildingsSummary = (buildings: readonly VillageBuilding[]) =>
  `${buildings.length} ${buildings.length === 1 ? 'building' : 'buildings'}`

/**
 * How many buildings have lights and when Dusk starts today, such as `6 lit · Dusk at 4:12 pm`.
 * @param buildings The village's buildings.
 * @param sky Today's moments, once the gateway has reported them.
 */
export function lightsSummary(
  buildings: readonly VillageBuilding[],
  sky: LightsSky | null
): string {
  const lit = `${buildings.filter(({ lights }) => lights).length} lit`
  return sky?.dusk ? `${lit} · Dusk at ${formatLocalTime(sky.dusk)}` : lit
}
