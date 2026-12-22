/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import type { SpriteKind } from '../../utils/sceneryPlan'
import MapBrushTree from '../MapBrushTree'
import MapCarolers from '../MapCarolers'
import MapCarriage from '../MapCarriage'
import MapChristmasTree from '../MapChristmasTree'
import MapGasLamp from '../MapGasLamp'
import MapHouse from '../MapHouse'

export interface MapSpriteProps {
  kind: SpriteKind
  x: number
  y: number
  scale: number
  tint: number
  lit?: boolean
}

const drawings: Record<SpriteKind, (tint: number, lit?: boolean) => ReactNode> =
  {
    shop: (tint, lit) => <MapHouse kind="shop" tint={tint} lit={lit} />,
    timbered: (tint, lit) => <MapHouse kind="timbered" tint={tint} lit={lit} />,
    terrace: (tint, lit) => <MapHouse kind="terrace" tint={tint} lit={lit} />,
    tree: (tint) => (
      <g transform="scale(1.25 1.4)">
        <MapBrushTree tint={tint} />
      </g>
    ),
    lamp: () => <MapGasLamp />,
    carriage: (tint) => <MapCarriage tint={tint} />,
    christmasTree: () => <MapChristmasTree />,
    carolers: () => <MapCarolers />,
  }

/**
 * One piece of the village standing upright at its place on the map, a house lit or dark when `lit` says so.
 */
export default function MapSprite({
  kind,
  x,
  y,
  scale,
  tint,
  lit,
}: MapSpriteProps) {
  return (
    <g
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale})`}
      aria-hidden
    >
      {drawings[kind](tint, lit)}
    </g>
  )
}
