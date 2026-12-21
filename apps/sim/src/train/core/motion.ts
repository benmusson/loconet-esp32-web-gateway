/* SPDX-License-Identifier: GPL-3.0-or-later */

import { MS_PER_S } from './constants.ts'
import {
  limitedSpeed,
  paceSpeed,
  scaleMs,
  zoneAhead,
  zoneConfig,
} from './route.ts'
import type { Train, TrainState } from './types.ts'

function stallMs(train: Train, timeoutMs: number): number {
  const regular = paceSpeed(train.config, 'regular')
  return Math.max(scaleMs(timeoutMs, regular, train.speed), timeoutMs)
}

const zoneStallMs = (train: Train) =>
  stallMs(
    train,
    zoneConfig(train.config, train.zone as number).timeout_s * MS_PER_S
  )

const lapStallMs = (train: Train) =>
  stallMs(
    train,
    train.config.zones.reduce((total, zone) => total + zone.timeout_s, 0) *
      MS_PER_S
  )

/**
 * Stop at once in `state`.
 * @param train The train.
 * @param state The state to stop in.
 */
export function halt(train: Train, state: TrainState): void {
  train.crossing_valid = false
  train.state = state
  train.speed = 0
}

/**
 * Change speed within the limit. A change mid-zone means the crossing can't be timed.
 * @param train The train.
 * @param speed The new speed.
 */
export function setSpeed(train: Train, speed: number): void {
  const limited = limitedSpeed(train.config, speed)
  if (limited !== train.speed) train.crossing_valid = false
  train.speed = limited
}

/**
 * Run on at `speed`, with a stall deadline for the current zone.
 * @param train The train.
 * @param speed The speed.
 * @param now The gateway's clock.
 */
export function run(train: Train, speed: number, now: number): void {
  train.state = 'running'
  setSpeed(train, speed)
  train.deadline_ms = now + zoneStallMs(train)
}

/**
 * Run at `speed` until a zone reports the train, with a deadline for a whole lap.
 * @param train The train.
 * @param speed The speed.
 * @param now The gateway's clock.
 */
export function locate(train: Train, speed: number, now: number): void {
  train.state = 'locating'
  setSpeed(train, speed)
  train.deadline_ms = now + lapStallMs(train)
}

const destinationApproachSpeed = (train: Train) =>
  zoneConfig(train.config, train.plan[0].to).approach_speed

/**
 * Slow to the destination's approach speed in the zone before it, with a stall deadline for that speed.
 * @param train The train.
 * @param now The gateway's clock.
 */
export function slowForDestination(train: Train, now: number): void {
  train.state = 'arriving'
  setSpeed(train, destinationApproachSpeed(train))
  train.deadline_ms = now + zoneStallMs(train)
}

/**
 * Keep the approach speed in the destination until its stop delay is over.
 * @param train The train.
 * @param now The gateway's clock.
 */
export function stopInDestination(train: Train, now: number): void {
  train.state = 'arriving'
  setSpeed(train, destinationApproachSpeed(train))
  const { stop_delay_s } = zoneConfig(train.config, train.zone as number)
  train.deadline_ms = now + stop_delay_s * MS_PER_S
}

/**
 * Run on for the trip under way: slow down before its destination, otherwise keep its pace.
 * @param train The train.
 * @param now The gateway's clock.
 */
export function continueTrip(train: Train, now: number): void {
  const trip = train.plan[0]
  if (!trip) {
    run(train, paceSpeed(train.config, 'regular'), now)
    return
  }
  const next = zoneAhead(train.config, train.zone, train.direction)
  if (trip.laps === 0 && next === trip.to) {
    slowForDestination(train, now)
    return
  }
  run(train, paceSpeed(train.config, trip.pace), now)
}

/**
 * Whether the train is meant to be rolling.
 * @param train The train.
 */
export const isMoving = (train: Train) =>
  train.state === 'locating' ||
  train.state === 'running' ||
  train.state === 'arriving'
