/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  Direction,
  TrainConfig,
  TrainPace,
} from '@loconet-web-gateway/api'

/**
 * The number of zones.
 * @param config The train's settings.
 */
export const zoneCount = (config: TrainConfig) => config.zones.length

/**
 * A zone's settings.
 * @param config The train's settings.
 * @param zone The zone, counted from 1.
 */
export const zoneConfig = (config: TrainConfig, zone: number) =>
  config.zones[zone - 1]

/**
 * The zone after `zone` running in `direction`, or null when `zone` is unknown.
 * @param config The train's settings.
 * @param zone The zone, or null.
 * @param direction The way the train runs.
 */
export function zoneAhead(
  config: TrainConfig,
  zone: number | null,
  direction: Direction
): number | null {
  if (zone === null) return null
  const count = zoneCount(config)
  if (direction === 'reverse') return zone <= 1 ? count : zone - 1
  return zone >= count ? 1 : zone + 1
}

/**
 * How many zones the train enters running from `from` to `to`: a full lap when they are the same.
 * @param config The train's settings.
 * @param from The zone it starts in.
 * @param to The zone it ends in.
 * @param direction The way it runs.
 */
export function zoneDistance(
  config: TrainConfig,
  from: number,
  to: number,
  direction: Direction
): number {
  let zone: number | null = from
  for (let steps = 1; steps < zoneCount(config); steps++) {
    zone = zoneAhead(config, zone, direction)
    if (zone === to) return steps
  }
  return zoneCount(config)
}

/**
 * The first station after `zone` in `direction`, `zone` itself after a full lap, or null.
 * @param config The train's settings.
 * @param zone The zone, or null.
 * @param direction The way the train runs.
 */
export function stationAhead(
  config: TrainConfig,
  zone: number | null,
  direction: Direction
): number | null {
  let candidate = zone
  for (let steps = 0; steps < zoneCount(config); steps++) {
    candidate = zoneAhead(config, candidate, direction)
    if (candidate !== null && zoneConfig(config, candidate).station) {
      return candidate
    }
  }
  return null
}

/**
 * Whether any zone is a station.
 * @param config The train's settings.
 */
export const hasStation = (config: TrainConfig) =>
  config.zones.some((zone) => zone.station)

/**
 * A speed held to the speed limit.
 * @param config The train's settings.
 * @param speed The speed.
 */
export const limitedSpeed = (config: TrainConfig, speed: number) =>
  Math.min(speed, config.train.speed_limit)

/**
 * The speed of a timetable pace, within the speed limit.
 * @param config The train's settings.
 * @param pace The pace.
 */
export const paceSpeed = (config: TrainConfig, pace: TrainPace) =>
  limitedSpeed(config, config.timetable[`${pace}_speed`])

/**
 * `ms` at `speed` scaled to how long it takes at `target`; unscaled when either is 0.
 * @param ms The time.
 * @param speed The speed it was taken at.
 * @param target The speed to scale to.
 */
export const scaleMs = (ms: number, speed: number, target: number) =>
  speed === 0 || target === 0 ? ms : Math.trunc((ms * speed) / target)
