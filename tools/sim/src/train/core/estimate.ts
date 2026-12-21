/* SPDX-License-Identifier: GPL-3.0-or-later */

import { MS_PER_S } from './constants.ts'
import { isMoving } from './motion.ts'
import {
  limitedSpeed,
  paceSpeed,
  scaleMs,
  zoneAhead,
  zoneConfig,
  zoneCount,
  zoneDistance,
} from './route.ts'
import type { Train, TrainTrip } from './types.ts'

/** When a planned trip departs and arrives, in milliseconds from now, or null when unknown. */
export interface TripTimes {
  departs_in_ms: number | null
  arrives_in_ms: number | null
}

const later = (base: number | null, added: number | null) =>
  base === null || added === null ? null : base + added

const remainingMs = (train: Train, now: number) =>
  Math.max(train.deadline_ms - now, 0)

function meanCrossingMs(train: Train): number | null {
  const timed = train.zone_stats
    .slice(0, zoneCount(train.config))
    .flatMap(({ average_ms }) => (average_ms === null ? [] : [average_ms]))
  if (timed.length === 0) return null
  return Math.trunc(
    timed.reduce((total, value) => total + value, 0) / timed.length
  )
}

function crossingMs(train: Train, zone: number, speed: number, mean: number) {
  const regularMs = train.zone_stats[zone - 1].average_ms ?? mean
  return scaleMs(regularMs, paceSpeed(train.config, 'regular'), speed)
}

function routeMs(
  train: Train,
  trip: TrainTrip,
  start: number,
  elapsedMs: number,
  mean: number | null
): number | null {
  if (mean === null) return null
  const { config } = train
  const destination = zoneConfig(config, trip.to)
  const tripSpeed = paceSpeed(config, trip.pace)
  const approachSpeed = limitedSpeed(config, destination.approach_speed)
  const crossings =
    zoneDistance(config, start, trip.to, trip.direction) +
    trip.laps * zoneCount(config)
  let total = destination.stop_delay_s * MS_PER_S
  let zone = start
  for (let index = 0; index < crossings; index++) {
    const entry = index === crossings - 1
    let crossing = crossingMs(
      train,
      zone,
      entry ? approachSpeed : tripSpeed,
      mean
    )
    if (index === 0) crossing = Math.max(crossing - elapsedMs, 0)
    total += crossing
    zone = zoneAhead(config, zone, trip.direction) as number
  }
  return total
}

function timeInZoneMs(train: Train, now: number): number {
  const entered = train.zone_stats[(train.zone as number) - 1].entered_ms
  return entered === null ? 0 : now - entered
}

function estimateCurrent(
  train: Train,
  now: number,
  mean: number | null
): TripTimes {
  const trip = train.plan[0]
  if (train.state === 'boarding') {
    const departs = remainingMs(train, now)
    const route = routeMs(train, trip, train.zone as number, 0, mean)
    return { departs_in_ms: departs, arrives_in_ms: later(departs, route) }
  }
  if (train.state === 'arriving' && train.zone === trip.to) {
    return { departs_in_ms: null, arrives_in_ms: remainingMs(train, now) }
  }
  if (isMoving(train) && train.zone !== null) {
    const elapsed = timeInZoneMs(train, now)
    return {
      departs_in_ms: null,
      arrives_in_ms: routeMs(train, trip, train.zone, elapsed, mean),
    }
  }
  return { departs_in_ms: null, arrives_in_ms: null }
}

function estimateNext(
  train: Train,
  trip: TrainTrip,
  previous: TripTimes,
  mean: number | null
): TripTimes {
  const departs = later(previous.arrives_in_ms, trip.dwell_s * MS_PER_S)
  const route = routeMs(train, trip, trip.from as number, 0, mean)
  return { departs_in_ms: departs, arrives_in_ms: later(departs, route) }
}

/**
 * Estimate each trip of the plan from the zone crossing averages. A zone not timed yet counts as
 * the mean of those that are; with none timed, or once one trip is unknown, the times are unknown.
 * @param train The train.
 * @param now The gateway's clock.
 */
export function estimatePlan(train: Train, now: number): TripTimes[] {
  if (train.plan.length === 0) return []
  const mean = meanCrossingMs(train)
  const times = [estimateCurrent(train, now, mean)]
  for (const trip of train.plan.slice(1)) {
    times.push(estimateNext(train, trip, times[times.length - 1], mean))
  }
  return times
}
