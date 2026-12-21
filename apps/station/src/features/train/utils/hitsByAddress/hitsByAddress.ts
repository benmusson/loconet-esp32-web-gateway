/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { SensorHit } from '../../../../store'

/**
 * The times each sensor turned on, newest first, at most `limit` per sensor.
 * @param hits Sensor hits, oldest first.
 * @param limit The most times to keep per sensor.
 */
export default function hitsByAddress(
  hits: readonly SensorHit[],
  limit: number
): Map<number, number[]> {
  const byAddress = new Map<number, number[]>()
  for (let index = hits.length - 1; index >= 0; index--) {
    const { address, at } = hits[index]
    const times = byAddress.get(address) ?? []
    if (times.length < limit) times.push(at)
    byAddress.set(address, times)
  }
  return byAddress
}
