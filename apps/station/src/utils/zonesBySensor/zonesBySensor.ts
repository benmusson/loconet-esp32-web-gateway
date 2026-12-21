/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'

export interface NumberedZone extends TrainZone {
  number: number
}

/**
 * The train zones keyed by the address of their sensor, each with its number from 1.
 * @param zones The zones in the order the train passes them.
 */
export default function zonesBySensor(
  zones: readonly TrainZone[]
): Map<number, NumberedZone> {
  return new Map(
    zones.map((zone, index) => [zone.sensor, { ...zone, number: index + 1 }])
  )
}
