/* SPDX-License-Identifier: GPL-3.0-or-later */
import MapBrushTree from '../MapBrushTree'

export interface MapMountainProps {
  x: number
  y: number
  scale: number
  flip: boolean
}

const FIRS: [number, number, number][] = [
  [-52, 34, 1.1],
  [-38, 44, 0.9],
  [-62, 46, 0.8],
  [46, 36, 1],
  [58, 46, 0.85],
]

/**
 * Snowy rocks at an end of the layout, behind the track: brown crags with snow on every ledge,
 * drifts at the foot and a few trees clinging on. Drawn round its middle.
 */
export default function MapMountain({ x, y, scale, flip }: MapMountainProps) {
  return (
    <g
      className="map-mountain"
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${flip ? -scale : scale} ${scale})`}
      aria-hidden
    >
      <path
        className="map-rock"
        d="M-80 52-72 22-60 8-52-16-38-28-28-56-16-46-5-72 7-58 17-66 30-38 42-30 52-6 64 10 74 30 82 52Z"
      />
      <path
        className="map-rock-shade"
        d="M-28-56-22-18-38-28ZM-5-72 1-28-16-46ZM17-66 20-22 7-58ZM42-30 40 8 30-38ZM-52-16-46 20-60 8ZM64 10 60 40 52-6Z"
      />
      <path
        className="map-rock-snow"
        d="M-28-56-16-46-19-39-24-43-30-36-34-45ZM-5-72 7-58 3-52-2-57-7-50-11-57ZM17-66 27-46 22-44 18-50 13-46ZM-52-16-42-24-45-15-50-18-56-8ZM42-30 50-12 45-13 41-20 36-16ZM64 10 72 26 66 24 62 18 58 20Z"
      />
      <path
        className="map-rock-ledge"
        d="M-44-2h12M-20-6h10M4-12h14M24 4h12M-64 24h10M-8 18h12M40 22h10"
      />
      {FIRS.map(([firX, firY, firScale]) => (
        <g
          key={firX}
          transform={`translate(${firX} ${firY}) scale(${firScale})`}
        >
          <MapBrushTree tint={firX > 0 ? 1 : 0} />
        </g>
      ))}
      <path
        className="map-rock-drift"
        d="M-84 54Q-66 32-46 42Q-26 30-4 40Q18 28 38 40Q60 30 86 54Z"
      />
    </g>
  )
}
