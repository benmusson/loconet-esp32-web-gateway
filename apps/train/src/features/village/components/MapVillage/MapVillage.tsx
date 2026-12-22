/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import type { BuildingKind } from '../../utils/buildingFor'
import { BUILDING_SCALE } from '../../utils/chimneyFor'
import type { PlacedSprite } from '../../utils/villageSprites'
import MapBuilding from '../MapBuilding'
import MapGasLamp from '../MapGasLamp'
import MapSprite from '../MapSprite'
import './mapScenery.css'

export interface VillageBuilding {
  number: number
  kind: BuildingKind
  x: number
  y: number
  lit: boolean
}

export interface MapVillageProps {
  sprites: PlacedSprite[]
  buildings: VillageBuilding[]
  lamps: { x: number; y: number }[]
  lights: ReadonlyMap<string, boolean>
}

const BUILDING_BASE = 11 * BUILDING_SCALE

/**
 * Everything that stands up in the village, the zones' own buildings among the rest, drawn from
 * the back of the picture to the front so nearer things stand in front. Houses that show a real house's lights
 * are lit or dark as `lights` says, by building key.
 */
export default function MapVillage({
  sprites,
  buildings,
  lamps,
  lights,
}: MapVillageProps) {
  const standing: { key: string; base: number; node: ReactNode }[] = [
    ...sprites.map(({ key, kind, x, y, scale, tint, building }) => ({
      key,
      base: y,
      node: (
        <MapSprite
          kind={kind}
          x={x}
          y={y}
          scale={scale}
          tint={tint}
          lit={building === null ? undefined : lights.get(building)}
        />
      ),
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
