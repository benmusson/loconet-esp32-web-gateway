/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'

const MIN_MS = 1_000

function meanCrossingMs(zones: TrainStatus['zones']): number | null {
  const timed = zones.flatMap(({ average_ms }) =>
    average_ms === null ? [] : [average_ms]
  )
  if (timed.length === 0) return null
  return timed.reduce((sum, ms) => sum + ms, 0) / timed.length
}

/**
 * How long the train takes to cross a zone at its present speed, as the firmware's train_estimate works it out: the
 * zone's average crossing at regular speed, or the mean of the zones that have one, scaled from the regular speed
 * within the speed limit to the present speed. With no crossing timed yet, a quarter of the zone's stall timeout, so
 * the map still moves; the firmware gives no estimate then.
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
  const regularMs =
    train.zones[zone - 1]?.average_ms ??
    meanCrossingMs(train.zones) ??
    ((config.zones[zone - 1]?.timeout_s ?? 30) * 1_000) / 4
  const regular = Math.min(
    config.timetable.regular_speed,
    config.train.speed_limit
  )
  if (regular === 0 || train.speed === 0) return Math.max(MIN_MS, regularMs)
  return Math.max(MIN_MS, (regularMs * regular) / train.speed)
}
