/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageStyle } from '@loconet-web-gateway/api'
import type { ReactNode } from 'react'

import { BUILDING_SCALE } from '../../utils/chimneyFor'
import { BUILDING_DRAWINGS } from '../MapBuilding/buildingDrawings'

export type HouseKind = 'shop' | 'timbered' | 'terrace'

const BUILDING_BASE = 11

function standing(kind: Exclude<VillageStyle, HouseKind>) {
  return () => (
    <g transform={`scale(${BUILDING_SCALE}) translate(0 ${-BUILDING_BASE})`}>
      {BUILDING_DRAWINGS[kind]()}
    </g>
  )
}

const pane = (x: number, y: number, width = 4, height = 5) => (
  <rect
    key={`${x}-${y}`}
    className="map-window"
    x={x}
    y={y}
    width={width}
    height={height}
    rx="0.5"
  />
)

function Shop() {
  return (
    <>
      <rect className="map-chimney" x="4" y="-39" width="3.6" height="9" />
      <rect className="map-house-wall" x="-11" y="-27" width="22" height="27" />
      <path className="map-roof" d="M-12.5 -26 0 -38 12.5 -26Z" />
      <path
        className="map-roof-snow"
        d="M-12.5 -26 0 -38 12.5 -26 10 -26 0 -35.2 -10 -26Z"
      />
      {pane(-8, -22)}
      {pane(4, -22)}
      <rect
        className="map-shopfront"
        x="-10"
        y="-13.5"
        width="20"
        height="13.5"
      />
      <rect className="map-fascia" x="-9.5" y="-15.5" width="19" height="2.6" />
      <rect
        className="map-window map-window-bright"
        x="-8.4"
        y="-11.5"
        width="10"
        height="7"
        rx="0.6"
      />
      <path className="map-glazing" d="M-3.4 -11.5V-4.5M-8.4 -8H1.6" />
      <rect
        className="map-door"
        x="3.4"
        y="-11"
        width="4.6"
        height="11"
        rx="0.8"
      />
      <path className="map-sill-snow" d="M-9 -4.2H2.4" />
    </>
  )
}

function Timbered() {
  return (
    <>
      <rect className="map-chimney" x="-8" y="-37" width="3.4" height="8" />
      <rect className="map-house-wall" x="-11" y="-14" width="22" height="14" />
      <rect className="map-wall" x="-13" y="-26" width="26" height="12.5" />
      <path
        className="map-timber"
        d="M-13 -26H13M-13 -14H13M-6.5 -26V-14M0 -26V-14M6.5 -26V-14M-13 -26-6.5 -14M13 -26 6.5 -14"
      />
      <path className="map-roof" d="M-14.5 -25 0 -36 14.5 -25Z" />
      <path
        className="map-roof-snow"
        d="M-14.5 -25 0 -36 14.5 -25 12 -25 0 -33.3 -12 -25Z"
      />
      {pane(-10.5, -23.5, 3.6, 4.6)}
      {pane(-3.4, -23.5, 3.6, 4.6)}
      {pane(3.4, -23.5, 3.6, 4.6)}
      <rect
        className="map-window map-window-bright"
        x="-8.5"
        y="-10.5"
        width="7"
        height="6"
        rx="0.6"
      />
      <rect
        className="map-door"
        x="2.5"
        y="-10.5"
        width="4.5"
        height="10.5"
        rx="2.2"
      />
    </>
  )
}

function Terrace() {
  return (
    <>
      <rect className="map-chimney" x="-1.8" y="-34" width="3.6" height="7" />
      <rect className="map-house-wall" x="-17" y="-23" width="34" height="23" />
      <path
        className="map-roof"
        d="M-18.5 -22 -9 -32.5 0.5 -22ZM-0.5 -22 9 -32.5 18.5 -22Z"
      />
      <path
        className="map-roof-snow"
        d="M-18.5 -22 -9 -32.5 0.5 -22H-2L-9 -29.8 -16 -22ZM-0.5 -22 9 -32.5 18.5 -22H16L9 -29.8 2 -22Z"
      />
      {[-14, -6.5, 3, 10.5].map((x) => pane(x, -19.5, 3.6, 4.6))}
      <rect
        className="map-window map-window-bright"
        x="-14"
        y="-11.5"
        width="9"
        height="6.5"
        rx="0.6"
      />
      <rect
        className="map-window map-window-bright"
        x="5"
        y="-11.5"
        width="9"
        height="6.5"
        rx="0.6"
      />
      <rect
        className="map-door"
        x="-2.2"
        y="-10"
        width="4.4"
        height="10"
        rx="2.2"
      />
      <path className="map-sill-snow" d="M-14.5 -4.6H-4.5M4.5 -4.6H14.5" />
    </>
  )
}

const HOUSES: Record<VillageStyle, () => ReactNode> = {
  shop: Shop,
  timbered: Timbered,
  terrace: Terrace,
  cottage: standing('cottage'),
  townhouse: standing('townhouse'),
  inn: standing('inn'),
  church: standing('church'),
  bakery: standing('bakery'),
  toyshop: standing('toyshop'),
  tower: standing('tower'),
}

/**
 * A house of the village standing on its base: a narrow shop with a lit bow window, a
 * half-timbered house with its upper storey jutting out, a pair of brick houses under two
 * gables, or one of the buildings that also stand beside the line, such as the church or the inn, all with snow on
 * the roof. Its lamps are lit, or follow the real house's lights when one shows on it.
 */
export default function MapHouse({
  kind,
  tint,
  lit,
}: {
  kind: VillageStyle
  tint: number
  lit?: boolean
}) {
  const House = HOUSES[kind]
  return (
    <g
      className={`map-house map-tint-${tint % 4}`}
      data-lights={lit === undefined ? undefined : lit ? 'on' : 'off'}
    >
      <ellipse
        className="map-building-glow"
        cx="0"
        cy="0"
        rx="18"
        ry="6"
        fill="url(#map-glow)"
      />
      <House />
    </g>
  )
}
