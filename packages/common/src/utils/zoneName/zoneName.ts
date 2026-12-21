/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'

/**
 * A zone's configured name, `Zone 3` when the zones have no such zone, or the fallback for no zone.
 * @param zones The train's zones, in order.
 * @param zone The zone number, from 1, or null.
 * @param fallback What to say for no zone.
 */
export default function zoneName(
  zones: readonly Pick<TrainZone, 'name'>[],
  zone: number | null,
  fallback = 'Unknown'
): string {
  if (zone === null) return fallback
  return zones[zone - 1]?.name ?? `Zone ${zone}`
}
