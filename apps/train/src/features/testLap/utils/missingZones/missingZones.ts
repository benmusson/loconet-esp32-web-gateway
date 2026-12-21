/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'

export interface MissingZone {
  number: number
  name: string
  sensor: number
}

/**
 * The zones whose detector has not answered in a test lap, to tell the user what to check.
 * @param zones The zones in order.
 * @param progress Which zones have answered, from `lapProgress`.
 */
export default function missingZones(
  zones: readonly TrainZone[],
  progress: readonly boolean[]
): MissingZone[] {
  return zones.flatMap((zone, index) =>
    progress[index]
      ? []
      : [{ number: index + 1, name: zone.name, sensor: zone.sensor }]
  )
}
