/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'

const SUGGESTED = [1, 3]

/**
 * Zones with two stations picked when none are yet: the second and fourth zones, each just after
 * the zone that leads into it.
 * @param zones The zones in order.
 */
export default function suggestStations(
  zones: readonly TrainZone[]
): TrainZone[] {
  if (zones.some((zone) => zone.station)) return [...zones]
  return zones.map((zone, index) => ({
    ...zone,
    station: SUGGESTED.includes(index),
  }))
}
