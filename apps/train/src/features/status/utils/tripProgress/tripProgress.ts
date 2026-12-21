/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'

import finishStation from '../../../../utils/finishStation'

const MOVING = new Set<TrainStatus['state']>([
  'starting',
  'running',
  'arriving',
])

function stepsBetween(from: number, to: number, way: number, count: number) {
  const steps = ((((to - from) * way) % count) + count) % count
  return steps === 0 ? count : steps
}

function previousStation(config: TrainConfig, to: number, way: number) {
  const count = config.zones.length
  for (let step = 1; step <= count; step++) {
    const zone = ((((to - 1 - way * step) % count) + count) % count) + 1
    if (config.zones[zone - 1]?.station) return zone
  }
  return to
}

/**
 * How far the train is from the station it left to the one it stops at next, from 0 to 1, a
 * zone at a time: half way through a zone counts as half a zone. Null while it is not on its
 * way between stations.
 * @param train The train status.
 * @param config The train configuration, for the stations.
 */
export default function tripProgress(
  train: TrainStatus,
  config: TrainConfig
): number | null {
  if (train.mode !== 'timetable' || !MOVING.has(train.state)) return null
  if (train.zone === null) return null
  const to = finishStation(config, train)
  if (to === null) return null
  if (train.state === 'arriving') return 1
  const trip = train.timetable[0]
  const way = (trip?.direction ?? train.direction) === 'reverse' ? -1 : 1
  const count = config.zones.length
  const from = trip?.from ?? previousStation(config, to, way)
  const distance = stepsBetween(from, to, way, count)
  const travelled =
    train.zone === from ? 0 : stepsBetween(from, train.zone, way, count)
  return Math.min(1, Math.max(0, (travelled + 0.5) / (distance + 1)))
}
