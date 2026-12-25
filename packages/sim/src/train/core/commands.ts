/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Direction, TrainConfig } from '@loconet-web-gateway/api'
import { randomSeed } from '../../core/random.ts'
import { ZONE_LIMIT } from './constants.ts'
import { halt, isMoving, setSpeed, slowForDestination } from './motion.ts'
import { hasStation, stationAhead, zoneAhead, zoneCount } from './route.ts'
import { endTimetable, lightsMask, park } from './timetable.ts'
import type {
  Train,
  TrainDriveRequest,
  TrainOutput,
  ZoneStats,
} from './types.ts'

const changed = (): TrainOutput => ({
  acquire: false,
  drive: null,
  changed: true,
})

const emptyStats = (): ZoneStats[] =>
  Array.from({ length: ZONE_LIMIT }, () => ({
    entered_ms: null,
    last_ms: null,
    average_ms: null,
  }))

/**
 * A stopped train in manual mode that doesn't know where it is.
 * @param config The train's settings.
 * @param seed Seeds the timetable's random choices.
 */
export const createTrain = (config: TrainConfig, seed: number): Train => ({
  config,
  state: 'stopped',
  mode: 'manual',
  direction: 'forward',
  zone: null,
  speed: 0,
  functions: 0,
  deadline_ms: 0,
  plan: [],
  trips: 0,
  random: randomSeed(seed),
  zone_stats: emptyStats(),
  crossing_valid: false,
  running_ms: 0,
  message: null,
  message_zone: null,
  acquire_requested: false,
  was_held: false,
  sent: null,
  last_tick_ms: 0,
  schedule_known: false,
  schedule_active: false,
  finishing: false,
  finish_lights_off: false,
  minute: null,
  learning: false,
})

const sameZones = (a: TrainConfig, b: TrainConfig) =>
  zoneCount(a) === zoneCount(b) &&
  a.zones.every((zone, index) => zone.sensor === b.zones[index].sensor)

/**
 * Apply new settings. The train stops; its position is forgotten if the zones changed.
 * @param train The train.
 * @param config The new settings.
 */
export function configure(train: Train, config: TrainConfig): TrainOutput {
  const same = sameZones(train.config, config)
  train.config = config
  train.learning = false
  halt(train, 'stopped')
  endTimetable(train)
  train.message = null
  if (!same) {
    train.zone = null
    train.zone_stats = emptyStats()
  }
  return changed()
}

/**
 * Start the timetable, or restart after a stall.
 * @param train The train.
 */
export function start(train: Train): TrainOutput {
  train.learning = false
  train.plan = []
  train.finishing = false
  train.mode = 'timetable'
  train.state = 'starting'
  train.message = null
  train.functions |= lightsMask(train)
  train.acquire_requested = true
  return changed()
}

function finishAtNextStation(train: Train, now: number): void {
  train.finishing = true
  if (train.plan.length === 0) return
  train.plan.length = 1
  if (train.state === 'arriving') return
  const trip = train.plan[0]
  trip.to = stationAhead(train.config, train.zone, train.direction) as number
  trip.laps = 0
  const next = zoneAhead(train.config, train.zone, train.direction)
  if (next === trip.to) slowForDestination(train, now)
}

/**
 * End the timetable gracefully: run on to the next station and park there. Stops at once when the
 * train isn't running the timetable, is boarding, or no zone is a station.
 * @param train The train.
 * @param lightsOff Turn the lights function off once parked.
 * @param now The gateway's clock.
 */
export function finish(
  train: Train,
  lightsOff: boolean,
  now: number
): TrainOutput {
  train.finish_lights_off = lightsOff
  const runsToAStation =
    train.mode === 'timetable' && isMoving(train) && hasStation(train.config)
  if (runsToAStation) finishAtNextStation(train, now)
  else park(train)
  return changed()
}

/**
 * Stop the train now and end the timetable.
 * @param train The train.
 */
export function stop(train: Train): TrainOutput {
  train.learning = false
  halt(train, 'stopped')
  endTimetable(train)
  return changed()
}

function takeOver(train: Train): void {
  endTimetable(train)
  train.message = null
  if (train.state === 'boarding') halt(train, 'stopped')
  if (train.state === 'arriving') train.state = 'starting'
}

function turn(train: Train, direction: Direction): void {
  if (direction !== train.direction) train.crossing_valid = false
  train.direction = direction
}

function driveSpeed(train: Train, speed: number): void {
  if (speed === 0) {
    halt(train, 'stopped')
    return
  }
  if (!isMoving(train)) train.state = 'starting'
  setSpeed(train, speed)
}

/**
 * Drive by hand. A speed or direction ends the timetable; functions alone leave the mode as it is.
 * @param train The train.
 * @param request What to change.
 */
export function drive(train: Train, request: TrainDriveRequest): TrainOutput {
  for (const [number, on] of Object.entries(request.functions ?? {})) {
    const mask = 2 ** Number(number)
    train.functions = on ? train.functions | mask : train.functions & ~mask
  }
  train.acquire_requested = true
  if (request.speed === undefined && request.direction === undefined) {
    return changed()
  }
  train.learning = false
  takeOver(train)
  if (request.direction !== undefined) turn(train, request.direction)
  if (request.speed !== undefined) driveSpeed(train, request.speed)
  return changed()
}
