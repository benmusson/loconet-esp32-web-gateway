/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { BuildingKind } from '../../utils/buildingFor'
import { BUILDING_SCALE } from '../../utils/chimneyFor'
import mapTransform from '../../utils/mapTransform'
import { BUILDING_DRAWINGS } from './buildingDrawings'

export interface MapBuildingProps {
  kind: BuildingKind
  x: number
  y: number
  lit: boolean
}

/**
 * A little Victorian building beside the line, drawn to match the zone's name: station house,
 * church, shop, bakery, toy shop, inn, cottage, townhouse, clock tower, mill, a grove with a
 * shed or a skating pond. Windows glow warm and spill light on the snow. A bridge
 * is part of the track instead.
 */
export default function MapBuilding({ kind, x, y, lit }: MapBuildingProps) {
  if (kind === 'bridge') return null
  return (
    <g
      className="map-building"
      data-lit={lit || undefined}
      transform={`${mapTransform({ x, y })} scale(${BUILDING_SCALE})`}
      aria-hidden
    >
      <ellipse
        className="map-building-glow"
        cx="0"
        cy="10"
        rx="26"
        ry="10"
        fill="url(#map-glow)"
      />
      {BUILDING_DRAWINGS[kind]()}
    </g>
  )
}
