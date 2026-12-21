/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Sensor, Snapshot } from '@loconet-web-gateway/api'

export interface SensorHit {
  address: number
  at: number
}

export const SENSOR_HIT_LIMIT = 400

/**
 * Whether the gateway restarted since the hits were recorded: a hit is later than the snapshot.
 * @param hits The hits so far.
 * @param snapshot The new snapshot.
 */
export function restartedSince(
  hits: readonly SensorHit[],
  snapshot: Snapshot
): boolean {
  return hits.some((hit) => hit.at > snapshot.ts)
}

function isNewHit(hits: readonly SensorHit[], sensor: Sensor): boolean {
  if (sensor.state !== 'on') return false
  return !hits.some(
    (hit) => hit.address === sensor.address && hit.at === sensor.updated_ms
  )
}

function byTime(a: SensorHit, b: SensorHit): number {
  return a.at - b.at
}

/**
 * The sensor hits after a snapshot: kept when the gateway has not restarted, plus every sensor the
 * snapshot reports on.
 * @param hits The hits so far, oldest first.
 * @param snapshot The snapshot.
 */
export function hitsAfterSnapshot(
  hits: readonly SensorHit[],
  snapshot: Snapshot
): SensorHit[] {
  const kept = restartedSince(hits, snapshot) ? [] : [...hits]
  const fresh = snapshot.sensors
    .filter((sensor) => isNewHit(kept, sensor))
    .map((sensor) => ({ address: sensor.address, at: sensor.updated_ms }))
  return [...kept, ...fresh].sort(byTime).slice(-SENSOR_HIT_LIMIT)
}

/**
 * The sensor hits after a sensor report: a report of a sensor turning on is a new hit.
 * @param hits The hits so far, oldest first.
 * @param sensor The reported sensor.
 */
export function hitsAfterSensor(
  hits: readonly SensorHit[],
  sensor: Sensor
): readonly SensorHit[] {
  if (!isNewHit(hits, sensor)) return hits
  const hit = { address: sensor.address, at: sensor.updated_ms }
  return [...hits, hit].slice(-SENSOR_HIT_LIMIT)
}
