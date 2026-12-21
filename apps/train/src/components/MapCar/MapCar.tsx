/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

export type CarKind = 'loco' | 'tender' | 'carriage'

const VIEW: Record<CarKind, [number, number, number, number]> = {
  loco: [-18, -10, 68, 20],
  tender: [-12, -9, 24, 18],
  carriage: [-16, -9, 32, 18],
}

function Carriage() {
  return (
    <>
      <rect
        className="map-carriage"
        x="-15"
        y="-8"
        width="30"
        height="16"
        rx="3"
      />
      <rect
        className="map-carriage-roof"
        x="-13"
        y="-5.5"
        width="26"
        height="11"
        rx="2.5"
      />
      <path className="map-carriage-line" d="M-14 -6.5H14M-14 6.5H14" />
    </>
  )
}

function Tender() {
  return (
    <>
      <rect
        className="map-tender"
        x="-11"
        y="-8"
        width="22"
        height="16"
        rx="2.5"
      />
      <rect
        className="map-coal"
        x="-8"
        y="-5.5"
        width="16"
        height="11"
        rx="2.5"
      />
    </>
  )
}

function Loco() {
  return (
    <>
      <ellipse
        className="map-train-beam"
        cx="32"
        cy="0"
        rx="16"
        ry="9"
        fill="url(#map-headlamp)"
      />
      <rect
        className="map-loco-cab"
        x="-17"
        y="-8.5"
        width="12"
        height="17"
        rx="2"
      />
      <rect
        className="map-loco"
        x="-6"
        y="-6.5"
        width="24"
        height="13"
        rx="6.5"
      />
      <path className="map-loco-band" d="M1 -6.4V6.4M9 -6.4V6.4" />
      <circle className="map-loco-dome" cx="5" cy="0" r="2.8" />
      <circle className="map-loco-chimney" cx="13" cy="0" r="3.1" />
      <rect
        className="map-buffer"
        x="18"
        y="-8"
        width="2.8"
        height="16"
        rx="1"
      />
      <circle className="map-loco-lamp" cx="20.5" cy="0" r="2" />
    </>
  )
}

const DRAWINGS: Record<CarKind, () => ReactNode> = {
  loco: Loco,
  tender: Tender,
  carriage: Carriage,
}

/**
 * One car of the train on the map, drawn around its middle in map units: the engine with its
 * headlamp beam, the tender or a carriage.
 */
export default function MapCar({ kind }: { kind: CarKind }) {
  const [left, top, width, height] = VIEW[kind]
  const Drawing = DRAWINGS[kind]
  return (
    <svg
      className="map-car-drawing"
      aria-hidden
      viewBox={VIEW[kind].join(' ')}
      width={width}
      height={height}
      style={{ left, top }}
    >
      <Drawing />
    </svg>
  )
}
