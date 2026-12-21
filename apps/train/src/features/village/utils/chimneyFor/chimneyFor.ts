/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { BuildingKind } from '../buildingFor'

export const BUILDING_SCALE = 1.12

const CHIMNEYS: Partial<Record<BuildingKind, [number, number]>> = {
  cottage: [5.7, -18],
  inn: [-7.3, -19],
  mill: [9, -27],
  bakery: [6.7, -20],
  townhouse: [-4.3, -25],
}

/**
 * Where smoke leaves a building's chimney on the map, or null for a building without one.
 * @param kind The kind of building.
 * @param building Where the building stands on the map.
 */
export default function chimneyFor(
  kind: BuildingKind,
  building: { x: number; y: number }
): { x: number; y: number } | null {
  const top = CHIMNEYS[kind]
  if (!top) return null
  return {
    x: building.x + top[0] * BUILDING_SCALE,
    y: building.y + top[1] * BUILDING_SCALE,
  }
}
