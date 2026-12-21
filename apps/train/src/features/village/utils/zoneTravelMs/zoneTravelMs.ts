/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'

const MIN_MS = 1_000

/**
 * How long the train takes to cross a zone at its present speed: the gateway's average crossing
 * at regular speed, or its last one, scaled to the speed. With neither, a quarter of the zone's
 * stall timeout.
 * @param train The train status, with its speed and zone timings.
 * @param zone The zone number, counted from 1.
 * @param config The train configuration.
 * @returns Milliseconds, at least one second.
 */
export default function zoneTravelMs(
  train: Pick<TrainStatus, 'speed' | 'zones'>,
  zone: number,
  config: TrainConfig
): number {
  const stats = train.zones[zone - 1]
  const regularMs =
    stats?.average_ms ??
    stats?.last_ms ??
    ((config.zones[zone - 1]?.timeout_s ?? 30) * 1_000) / 4
  const regular = Math.max(1, config.timetable.regular_speed)
  const speed = train.speed > 0 ? train.speed : regular
  return Math.max(MIN_MS, (regularMs * regular) / speed)
}
