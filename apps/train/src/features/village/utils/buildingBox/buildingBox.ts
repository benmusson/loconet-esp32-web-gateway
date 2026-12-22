/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'

import type { MapBox } from '../mapBox'
import { VILLAGE_STYLES } from '../villageStyles'

const BACK = 79
const FRONT = 213
const BACK_SCALE = 1
const FRONT_SCALE = 0.85

/**
 * How large a building is drawn where it stands: full size along the back row, a little smaller towards the room,
 * as the real village's buildings are.
 * @param y Where its base stands, in drawing units from the back.
 */
export function buildingScale(y: number): number {
  const share = Math.min(1, Math.max(0, (y - BACK) / (FRONT - BACK)))
  return BACK_SCALE + (FRONT_SCALE - BACK_SCALE) * share
}

/**
 * The room a building takes on the map, standing on its base.
 * @param building Its style and where it stands.
 */
export default function buildingBox({
  style,
  x,
  y,
}: Pick<VillageBuilding, 'style' | 'x' | 'y'>): MapBox {
  const scale = buildingScale(y)
  const { width, height } = VILLAGE_STYLES[style]
  const halfHeight = (height * scale) / 2
  return { x, y: y - halfHeight, halfWidth: (width * scale) / 2, halfHeight }
}
