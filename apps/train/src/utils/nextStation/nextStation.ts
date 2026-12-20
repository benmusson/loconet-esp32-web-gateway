import type { TrainConfig } from '@loconet-gateway/api'

/**
 * The number of the first station the train reaches after a zone, going round in order. With
 * one station, that is the same station a lap later.
 * @param config The train configuration.
 * @param zone The zone the train is in, counted from 1, or null when unknown.
 * @returns The station's zone number, or null when unknown or there are no stations.
 */
export default function nextStation(
  config: TrainConfig,
  zone: number | null
): number | null {
  if (zone === null) return null
  const count = config.zones.length
  for (let step = 1; step <= count; step++) {
    const candidate = ((zone - 1 + step) % count) + 1
    if (config.zones[candidate - 1]?.station) return candidate
  }
  return null
}
