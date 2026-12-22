/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'

const LAST_ID = 65535

/**
 * An id for a new building: one more than the highest in use, or the lowest free one once the highest is taken.
 * @param buildings The buildings so far.
 */
export default function nextBuildingId(
  buildings: readonly VillageBuilding[]
): number {
  const highest = Math.max(0, ...buildings.map(({ id }) => id))
  if (highest < LAST_ID) return highest + 1
  const used = new Set(buildings.map(({ id }) => id))
  let id = 1
  while (used.has(id)) id++
  return id
}
