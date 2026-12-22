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
  mirror?: boolean
}

const drawings: Record<SpriteKind, (tint: number) => ReactNode> = {
  shop: (tint) => <MapHouse kind="shop" tint={tint} />,
  timbered: (tint) => <MapHouse kind="timbered" tint={tint} />,
  terrace: (tint) => <MapHouse kind="terrace" tint={tint} />,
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
 * One piece of the village's scenery standing upright at its place on the map, flipped left to right when mirrored.
 */
export default function MapSprite({
  kind,
  x,
  y,
  scale,
  tint,
  mirror = false,
}: MapSpriteProps) {
  return (
    <g
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${mirror ? -scale : scale} ${scale})`}
      aria-hidden
    >
      {drawings[kind](tint)}
    </g>
  )
}
