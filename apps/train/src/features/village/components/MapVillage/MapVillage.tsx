/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'
import type { ReactNode } from 'react'

import type { BuildingKind } from '../../utils/buildingFor'
import { BUILDING_SCALE } from '../../utils/chimneyFor'
import type { PlacedSprite } from '../../utils/villageSprites'
import MapBuilding from '../MapBuilding'
import MapGasLamp from '../MapGasLamp'
import MapSprite from '../MapSprite'
import MapStyledBuilding from '../MapStyledBuilding'
import './mapScenery.css'

export interface VillageBuildingSpot {
  number: number
  kind: BuildingKind
  x: number
  y: number
  lit: boolean
}

export interface MapVillageProps {
  sprites: PlacedSprite[]
  houses: readonly VillageBuilding[]
  buildings: VillageBuildingSpot[]
  lamps: { x: number; y: number }[]
  lights: ReadonlyMap<number, boolean>
}

const BUILDING_BASE = 11 * BUILDING_SCALE

/**
 * Everything that stands up in the village, the village's own buildings and the zones' among the trees and lamps,
 * drawn from the back of the picture to the front so nearer things stand in front. Buildings that show a real
 * house's lights are lit or dark as `lights` says, by building id.
 */
export default function MapVillage({
  sprites,
  houses,
  buildings,
  lamps,
  lights,
}: MapVillageProps) {
  const standing: { key: string; base: number; node: ReactNode }[] = [
    ...sprites.map(({ key, kind, x, y, scale, tint, mirror }) => ({
      key,
      base: y,
      node: (
        <MapSprite
          kind={kind}
          x={x}
          y={y}
          scale={scale}
          tint={tint}
          mirror={mirror}
        />
      ),
    })),
    ...houses.map((house) => ({
      key: `house-${house.id}`,
      base: house.y,
      node: <MapStyledBuilding building={house} lit={lights.get(house.id)} />,
    })),
    ...buildings.map(({ number, kind, x, y, lit }) => ({
      key: `zone-${number}`,
      base: y + BUILDING_BASE,
      node: <MapBuilding kind={kind} x={x} y={y} lit={lit} />,
    })),
    ...lamps.map(({ x, y }) => ({
      key: `lamp-${x.toFixed(1)}-${y.toFixed(1)}`,
      base: y,
      node: (
        <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
          <MapGasLamp />
        </g>
      ),
    })),
  ]
  standing.sort((a, b) => a.base - b.base)
  return (
    <g className="map-village" aria-hidden>
      {standing.map(({ key, node }) => (
        <g key={key}>{node}</g>
      ))}
    </g>
  )
}
