/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageScenery } from '@loconet-web-gateway/api'

import type { MapBox } from '../mapBox'
import { SPRITE_SIZE } from '../sceneryPlan'

/** How large a piece of scenery is drawn, from its size in percent. */
export const sceneryScale = (size: number) => size / 100

/**
 * The room a piece of scenery takes on the map, standing on its foot.
 * @param piece Its kind, where it stands and how large it is.
 */
export default function sceneryBox({
  kind,
  x,
  y,
  size,
}: Pick<VillageScenery, 'kind' | 'x' | 'y' | 'size'>): MapBox {
  const scale = sceneryScale(size)
  const halfWidth = (SPRITE_SIZE[kind].width * scale) / 2
  const halfHeight = (SPRITE_SIZE[kind].height * scale) / 2
  return { x, y: y - halfHeight, halfWidth, halfHeight }
}
