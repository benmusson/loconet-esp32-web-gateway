/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'

const LIMIT = 8

/**
 * The zones for track spots found on a learning lap, in the order the train passed them. A spot
 * that already had a zone keeps its name and timings; new spots get a plain name and the timings
 * of the first zone. At most eight.
 * @param addresses The spots' sensor addresses, in order.
 * @param existing The zones there were before.
 */
export default function zonesFromSpots(
  addresses: readonly number[],
  existing: readonly TrainZone[]
): TrainZone[] {
  const template = existing[0]
  return addresses.slice(0, LIMIT).map((sensor, index) => {
    const known = existing.find((zone) => zone.sensor === sensor)
    if (known) return known
    return {
      name: `Place ${index + 1}`,
      sensor,
      station: false,
      approach_speed: template?.approach_speed ?? 15,
      stop_delay_s: template?.stop_delay_s ?? 2,
      timeout_s: template?.timeout_s ?? 30,
    }
  })
}
