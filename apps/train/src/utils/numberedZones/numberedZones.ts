/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'

export interface NumberedZone {
  zone: TrainZone
  number: number
}

/**
 * Zones with their numbers, counted from 1 in the order the train passes them. A zone's number
 * is its identity: zones are only added or removed at the end.
 * @param zones The zones in order.
 */
export default function numberedZones(
  zones: readonly TrainZone[]
): NumberedZone[] {
  return zones.map((zone, index) => ({ zone, number: index + 1 }))
}
