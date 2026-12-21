/* SPDX-License-Identifier: GPL-3.0-or-later */

import { MS_PER_S } from './constants.ts'
import { continueTrip, halt, run, stopInDestination } from './motion.ts'
import { advancePlan, buildPlan } from './plan.ts'
import { zoneAhead, zoneConfig } from './route.ts'
import type { Train } from './types.ts'

/**
 * The bit mask of the lights function, or 0 when there is none.
 * @param train The train.
 */
export function lightsMask(train: Train): number {
  const lights = train.config.train.functions.find((button) => button.lights)
  return lights ? 2 ** lights.number : 0
}

/**
 * Leave the station on the first trip of the plan, in its direction and at its pace.
 * @param train The train.
 * @param now The gateway's clock.
 */
export function depart(train: Train, now: number): void {
  train.direction = train.plan[0].direction
  continueTrip(train, now)
}

/**
 * Plan the timetable from where the train is and set off.
 * @param train The train.
 * @param now The gateway's clock.
 */
export function beginTimetable(train: Train, now: number): void {
  const departing =
    train.speed === 0 && zoneConfig(train.config, train.zone as number).station
  buildPlan(train, departing)
  if (departing) depart(train, now)
  else continueTrip(train, now)
}

function reachDestination(train: Train, now: number): void {
  const trip = train.plan[0]
  if (trip.laps === 0) {
    stopInDestination(train, now)
    return
  }
  trip.laps--
  continueTrip(train, now)
}

/**
 * Act on entering a new zone while moving.
 * @param train The train.
 * @param now The gateway's clock.
 */
export function enterZone(train: Train, now: number): void {
  if (train.mode !== 'timetable') run(train, train.speed, now)
  else if (train.state === 'locating') beginTimetable(train, now)
  else if (train.plan.length > 0 && train.zone === train.plan[0].to) {
    reachDestination(train, now)
  } else continueTrip(train, now)
}

/**
 * Switch to manual mode, dropping the plan.
 * @param train The train.
 */
export function endTimetable(train: Train): void {
  train.mode = 'manual'
  train.finishing = false
  train.plan = []
}

/**
 * Stop, end the timetable and turn the lights off if finishing asked for it.
 * @param train The train.
 */
export function park(train: Train): void {
  halt(train, train.state === 'stalled' ? 'stalled' : 'stopped')
  endTimetable(train)
  if (train.finish_lights_off) train.functions &= ~lightsMask(train)
  train.finish_lights_off = false
}

/**
 * The train has stopped at its destination: board, or park when finishing.
 * @param train The train.
 * @param now The gateway's clock.
 */
export function reachStop(train: Train, now: number): void {
  train.trips++
  if (train.finishing) {
    park(train)
    return
  }
  halt(train, 'boarding')
  advancePlan(train)
  train.deadline_ms = now + (train.plan[0]?.dwell_s ?? 0) * MS_PER_S
}

/**
 * Stop because the train didn't reach the next zone in time, or no zone found it.
 * @param train The train.
 */
export function stall(train: Train): void {
  train.finishing = false
  const locating = train.state === 'locating'
  halt(train, 'stalled')
  train.message = locating ? 'not_found' : 'stalled'
  train.message_zone = zoneAhead(train.config, train.zone, train.direction)
}
