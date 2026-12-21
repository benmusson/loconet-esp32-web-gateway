/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CSSProperties } from 'react'

import type { BuildingKind } from '../../utils/buildingFor'
import chimneyFor, { BUILDING_SCALE } from '../../utils/chimneyFor'
import loops from '../../utils/loops'
import squareLayout, { TREE_LIGHTS } from '../../utils/squareLayout'
import type { TrackGeometry } from '../../utils/trackPoint'
import Loop from '../Loop'
import MapSnow from '../MapSnow'
import './mapLife.css'

export interface LifeZone {
  number: number
  kind: BuildingKind
  building: { x: number; y: number }
  platform: { x: number; y: number }
}

export interface MapLifeProps {
  geometry: TrackGeometry
  zones: LifeZone[]
  nextStop: number | null
  active: boolean
  reduced: boolean
}

const SKATERS = ['first', 'second', 'third']

const at = (x: number, y: number): CSSProperties => ({ left: x, top: y })

/**
 * What keeps the village alive, drawn over the map so the compositor runs it without redrawing
 * the village: falling snow, smoke from the chimneys, skaters circling the ponds, lights
 * twinkling on the square's tree, and a ring pulsing at the next stop. It all pauses with the map.
 */
export default function MapLife({
  geometry,
  zones,
  nextStop,
  active,
  reduced,
}: MapLifeProps) {
  const motion = { active, reduced }
  const square = squareLayout(geometry)
  const chimneys = zones.flatMap(({ number, kind, building }) => {
    const chimney = chimneyFor(kind, building)
    return chimney ? [{ number, ...chimney }] : []
  })
  const rinks = [
    {
      key: 'square',
      x: square.origin.x + square.rink.x,
      y: square.origin.y + square.rink.y,
      skaters: SKATERS,
    },
    ...zones
      .filter(({ kind }) => kind === 'pond')
      .map(({ number, building }) => ({
        key: String(number),
        x: building.x,
        y: building.y + 2 * BUILDING_SCALE,
        skaters: SKATERS.slice(0, 2),
      })),
  ]
  const stop = zones.find(({ number }) => number === nextStop)
  const lights = (half: number) =>
    TREE_LIGHTS.filter((_, index) => index % 2 === half).map(([x, y]) => (
      <span key={`${x}-${y}`} className="map-life-light" style={at(x, y)} />
    ))

  return (
    <div className="map-life">
      <MapSnow geometry={geometry} {...motion} />
      {chimneys.map(({ number, x, y }, index) => (
        <Loop
          key={number}
          className="map-life-smoke"
          loop={loops.chimney}
          phase={index / 2}
          style={at(x, y)}
          {...motion}
        />
      ))}
      {rinks.map((rink) => (
        <span
          key={rink.key}
          className="map-life-rink"
          style={at(rink.x, rink.y)}
        >
          {rink.skaters.map((skater, index) => (
            <Loop
              key={skater}
              className="map-life-skater"
              loop={loops.skate}
              phase={index / 3}
              {...motion}
            />
          ))}
        </span>
      ))}
      <span
        className="map-life-tree"
        style={at(square.origin.x, square.origin.y)}
      >
        <Loop className="map-life-lights" loop={loops.twinkle} {...motion}>
          {lights(0)}
        </Loop>
        <Loop
          className="map-life-lights"
          loop={loops.twinkle}
          phase={0.5}
          {...motion}
        >
          {lights(1)}
        </Loop>
      </span>
      {stop && (
        <Loop
          className="map-life-pulse"
          loop={loops.pulse}
          style={at(stop.platform.x, stop.platform.y)}
          {...motion}
        />
      )}
    </div>
  )
}
