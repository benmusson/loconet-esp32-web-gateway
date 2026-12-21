/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Direction, TrainConfig } from '@loconet-web-gateway/api'

/**
 * The number of the first station the train reaches after a zone in its direction. With one
 * station, that is the same station a lap later.
 * @param config The train configuration.
 * @param zone The zone the train is in, counted from 1, or null when unknown.
 * @param direction The way the train is heading.
 * @returns The station's zone number, or null when unknown or there are no stations.
 */
export default function nextStation(
  config: TrainConfig,
  zone: number | null,
  direction: Direction = 'forward'
): number | null {
  if (zone === null) return null
  const count = config.zones.length
  const way = direction === 'forward' ? 1 : -1
  for (let step = 1; step <= count; step++) {
    const candidate = (((zone - 1 + way * step) % count) + count) % count
    if (config.zones[candidate]?.station) return candidate + 1
  }
  return null
}
