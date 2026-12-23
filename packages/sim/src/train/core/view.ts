/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainStatus } from '@loconet-web-gateway/api'
import { clockText } from '../../core/clock.ts'
import { FUNCTION_COUNT } from './constants.ts'
import { estimatePlan } from './estimate.ts'
import { messageText } from './message.ts'
import { zoneAhead, zoneCount } from './route.ts'
import { scheduleView, weekdayOf } from './schedule.ts'
import type { Train } from './types.ts'

/**
 * A function bit mask as F0 to F28.
 * @param mask The bit mask.
 */
export const functionList = (mask: number) =>
  Array.from({ length: FUNCTION_COUNT }, (_, number) =>
    Boolean(mask & (2 ** number))
  )

function timetable(train: Train, now: number): TrainStatus['timetable'] {
  if (train.mode !== 'timetable') return []
  const times = estimatePlan(train, now)
  return train.plan.map((trip, index) => ({
    from: trip.from,
    to: trip.to,
    direction: trip.direction,
    pace: trip.pace,
    laps: trip.laps,
    ...times[index],
  }))
}

/**
 * The train as `GET /api/train` and the train event carry it.
 * @param train The train.
 * @param now The gateway's clock.
 */
export const trainStatus = (train: Train, now: number): TrainStatus => ({
  state: train.state,
  mode: train.mode,
  finishing: train.finishing,
  direction: train.direction,
  zone: train.zone,
  next_zone: zoneAhead(train.config, train.zone, train.direction),
  speed: train.speed,
  functions: functionList(train.functions),
  timetable: timetable(train, now),
  trips: train.trips,
  problem: train.message,
  zones: train.zone_stats
    .slice(0, zoneCount(train.config))
    .map((stats) => ({ ...stats })),
  running_ms: train.running_ms,
  message: messageText(train),
  schedule: scheduleView(
    train.config.schedule,
    train.schedule_known,
    train.schedule_active,
    train.minute
  ),
  time: train.minute === null ? null : clockText(train.minute),
  day: train.minute === null ? null : weekdayOf(train.minute),
})
