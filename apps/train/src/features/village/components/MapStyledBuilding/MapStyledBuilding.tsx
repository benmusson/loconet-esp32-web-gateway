/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'

import { buildingScale } from '../../utils/buildingBox'
import MapHouse from '../MapHouse'

export interface MapStyledBuildingProps {
  building: Pick<VillageBuilding, 'id' | 'style' | 'x' | 'y' | 'mirror'>
  lit?: boolean
}

const TINTS = 4

/**
 * One of the village's buildings standing on its base where it was put, in its style, flipped when it is mirrored and
 * a little smaller towards the room. Its lamps follow the real house's lights when it has them.
 */
export default function MapStyledBuilding({
  building: { id, style, x, y, mirror },
  lit,
}: MapStyledBuildingProps) {
  const scale = buildingScale(y)
  return (
    <g
      transform={`translate(${x} ${y}) scale(${(mirror ? -scale : scale).toFixed(3)} ${scale.toFixed(3)})`}
      aria-hidden
    >
      <MapHouse kind={style} tint={id % TINTS} lit={lit} />
    </g>
  )
}
