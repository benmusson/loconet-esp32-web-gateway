/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'

import buildingBox from '../buildingBox'

/**
 * The building a touch means: the nearest whose drawn shape is within reach of it, the one in front when the touch is
 * inside several, or null.
 * @param buildings The buildings.
 * @param point Where the finger touched, in drawing units.
 * @param reach How far from a shape a touch still counts, in drawing units.
 */
export default function buildingAt(
  buildings: readonly VillageBuilding[],
  point: { x: number; y: number },
  reach: number
): VillageBuilding | null {
  let best: { building: VillageBuilding; distance: number } | null = null
  for (const building of buildings) {
    const box = buildingBox(building)
    const dx = Math.max(0, Math.abs(point.x - box.x) - box.halfWidth)
    const dy = Math.max(0, Math.abs(point.y - box.y) - box.halfHeight)
    const distance = Math.hypot(dx, dy)
    const nearer =
      best === null ||
      distance < best.distance ||
      (distance === best.distance && building.y > best.building.y)
    if (distance <= reach && nearer) best = { building, distance }
  }
  return best?.building ?? null
}
