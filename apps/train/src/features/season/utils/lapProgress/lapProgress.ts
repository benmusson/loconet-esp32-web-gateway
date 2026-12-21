/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Sensor, TrainZone } from '@loconet-web-gateway/api'

/**
 * Which zones have reported since a test lap started: a zone counts once its sensor sends any
 * report at or after the start time.
 * @param zones The zones in order.
 * @param sensors The latest report of every sensor, by address.
 * @param since The gateway time the lap started, in ms since it started.
 * @returns One entry per zone, true once that zone has reported.
 */
export default function lapProgress(
  zones: readonly TrainZone[],
  sensors: Readonly<Record<number, Sensor>>,
  since: number
): boolean[] {
  return zones.map((zone) => {
    const report = sensors[zone.sensor]
    return report !== undefined && report.updated_ms >= since
  })
}
