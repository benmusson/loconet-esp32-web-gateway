import type { TrainConfig } from '@loconet-gateway/api'

import type { ZoneEntry } from '../../store/trainReducer'

const SAMPLES = 3
const MIN_MS = 1_000

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2
}

function movingTimes(entries: readonly ZoneEntry[], config: TrainConfig) {
  const count = config.zones.length
  const times: { zone: number; ms: number }[] = []
  for (let index = 1; index < entries.length; index++) {
    const from = entries[index - 1]
    const to = entries[index]
    if (to.zone !== (from.zone % count) + 1) continue
    const zone = config.zones[from.zone - 1]
    const stopped = zone?.station ? zone.dwell_s * 1_000 : 0
    times.push({
      zone: from.zone,
      ms: Math.max(MIN_MS, to.at - from.at - stopped),
    })
  }
  return times
}

/**
 * How long the train takes to drive through a zone, not counting a stop at a station. Uses the
 * last few times it went from that zone to the next; with none, the typical time of the other
 * zones; with none at all, a quarter of the zone's stall timeout.
 * @param entries When the train entered each zone recently, oldest first.
 * @param zone The zone number, counted from 1.
 * @param config The train configuration.
 * @returns Milliseconds, at least one second and at most the zone's timeout.
 */
export default function zoneTravelMs(
  entries: readonly ZoneEntry[],
  zone: number,
  config: TrainConfig
): number {
  const timeout = (config.zones[zone - 1]?.timeout_s ?? 30) * 1_000
  const times = movingTimes(entries, config)
  const own = times.filter((time) => time.zone === zone).slice(-SAMPLES)
  const pool = own.length > 0 ? own : times.slice(-SAMPLES * 2)
  const estimate =
    pool.length > 0 ? median(pool.map((time) => time.ms)) : timeout / 4
  return Math.min(timeout, Math.max(MIN_MS, estimate))
}
