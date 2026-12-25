/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  Direction,
  TrainConfig,
  TrainPace,
  TrainTimetable,
} from '@loconet-web-gateway/api'
import { type RandomState, randomBelow } from '../../core/random.ts'
import { PERCENT_MAX, TIMETABLE_LENGTH } from './constants.ts'
import { stationAhead, zoneConfig, zoneCount } from './route.ts'
import type { Train, TrainTrip } from './types.ts'

/**
 * True with the given chance.
 * @param state The random state.
 * @param percent The chance in percent.
 */
const randomChance = (state: RandomState, percent: number) =>
  randomBelow(state, PERCENT_MAX) < percent

const isStation = (config: TrainConfig, zone: number) =>
  zoneConfig(config, zone).station

function stationCountExcept(config: TrainConfig, excluded: number) {
  let count = 0
  for (let zone = 1; zone <= zoneCount(config); zone++) {
    if (zone !== excluded && isStation(config, zone)) count++
  }
  return count
}

function randomStation(
  config: TrainConfig,
  random: RandomState,
  from: number
): number {
  const count = stationCountExcept(config, from)
  if (count === 0) return from
  let remaining = randomBelow(random, count)
  for (let zone = 1; zone <= zoneCount(config); zone++) {
    if (zone === from || !isStation(config, zone)) continue
    if (remaining === 0) return zone
    remaining--
  }
  return from
}

function randomDirection(
  timetable: TrainTimetable,
  random: RandomState,
  previous: Direction
): Direction {
  if (!randomChance(random, timetable.reverse_percent)) return previous
  return previous === 'forward' ? 'reverse' : 'forward'
}

const randomLaps = (timetable: TrainTimetable, random: RandomState) =>
  randomChance(random, timetable.extra_laps_percent)
    ? 1 + randomBelow(random, timetable.extra_laps_max)
    : 0

function randomPace(timetable: TrainTimetable, random: RandomState): TrainPace {
  if (!randomChance(random, timetable.pace_percent)) return 'regular'
  return randomBelow(random, 2) === 0 ? 'leisurely' : 'express'
}

const randomDwell = (timetable: TrainTimetable, random: RandomState) =>
  timetable.dwell_min_s +
  randomBelow(random, timetable.dwell_max_s - timetable.dwell_min_s + 1)

/**
 * A random trip leaving from where the previous one ends.
 * @param config The train's settings.
 * @param random The random state.
 * @param previous Where and which way the previous trip ended.
 */
export function tripAfter(
  config: TrainConfig,
  random: RandomState,
  previous: { to: number; direction: Direction }
): TrainTrip {
  const { timetable } = config
  const to = randomStation(config, random, previous.to)
  const direction = randomDirection(timetable, random, previous.direction)
  const laps = randomLaps(timetable, random)
  const pace = randomPace(timetable, random)
  return {
    from: previous.to,
    to,
    direction,
    pace,
    laps,
    dwell_s: randomDwell(timetable, random),
  }
}

function fillPlan(train: Train): void {
  while (train.plan.length < TIMETABLE_LENGTH) {
    const last = train.plan[train.plan.length - 1]
    train.plan.push(tripAfter(train.config, train, last))
  }
}

function firstTrip(
  train: Train,
  station: number,
  departing: boolean
): TrainTrip {
  if (departing) {
    const arrived = { to: train.zone as number, direction: train.direction }
    return { ...tripAfter(train.config, train, arrived), dwell_s: 0 }
  }
  return {
    from: null,
    to: station,
    direction: train.direction,
    pace: 'regular',
    laps: 0,
    dwell_s: 0,
  }
}

/**
 * Plan the timetable from where the train is: empty when no zone is a station, one trip when finishing.
 * @param train The train.
 * @param departing The train waits at a station, so the first trip leaves from it at once.
 */
export function buildPlan(train: Train, departing: boolean): void {
  train.plan = []
  const station = stationAhead(train.config, train.zone, train.direction)
  if (station === null) return
  train.plan = [firstTrip(train, station, departing)]
  if (!train.finishing) fillPlan(train)
}

/**
 * Drop the trip just completed and add a new one at the end.
 * @param train The train.
 */
export function advancePlan(train: Train): void {
  train.plan.shift()
  if (train.plan.length > 0) fillPlan(train)
}
