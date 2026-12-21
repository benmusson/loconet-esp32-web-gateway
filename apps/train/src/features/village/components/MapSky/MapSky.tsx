/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackGeometry } from '../../utils/trackPoint'
import MapSkyline from '../MapSkyline'

const STARS = Array.from({ length: 48 }, (_, index) => ({
  x: (index * 97) % 100,
  y: (index * 37) % 100,
  size: 0.6 + (index % 3) * 0.35,
}))

const SKY_DEPTH = 320

const HILLS: [number, number][] = [
  [-60, 8],
  [-30, 26],
  [-8, 14],
  [12, 30],
  [30, 18],
  [48, 36],
  [66, 20],
  [84, 32],
  [104, 16],
  [130, 28],
  [160, 10],
]

const DRIFTS: [number, number, number][] = [
  [8, 34, 26],
  [30, 58, 34],
  [12, 82, 30],
  [62, 92, 40],
  [88, 40, 24],
  [92, 76, 30],
  [46, 30, 22],
  [70, 62, 20],
]

/**
 * The scene behind the village: a night sky with a moon and stars over the rooftops of the town,
 * snowy ground with soft drifts, carried on past the drawing's edges so it fills any screen.
 * Decorative.
 */
export default function MapSky({ geometry }: { geometry: TrackGeometry }) {
  const { width, height } = geometry
  const horizon = geometry.horizon / height
  const skyDepth = Math.max(geometry.horizon, SKY_DEPTH)
  return (
    <g className="map-sky" aria-hidden>
      <defs>
        <linearGradient id="map-backdrop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="map-sky-top" />
          <stop offset={horizon} className="map-sky-low" />
          <stop offset={horizon + 0.05} className="map-snow-far" />
          <stop offset="1" className="map-snow-near" />
        </linearGradient>
        <radialGradient id="map-headlamp">
          <stop offset="0" stopColor="#fff4c8" stopOpacity="0.7" />
          <stop offset="0.5" stopColor="#ffe08a" stopOpacity="0.25" />
          <stop offset="1" stopColor="#ffe08a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="map-glow">
          <stop offset="0" stopColor="#ffc95e" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffc95e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect
        className="map-surround-sky"
        x={-width * 4}
        y={-height * 8}
        width={width * 9}
        height={height * 8 + 1}
      />
      <rect
        x={-width * 4}
        width={width * 9}
        height={height}
        fill="url(#map-backdrop)"
      />
      <rect
        className="map-surround-snow"
        x={-width * 4}
        y={height - 1}
        width={width * 9}
        height={height * 8}
      />
      <g className="map-stars">
        {STARS.map((star) => (
          <circle
            key={`${star.x}-${star.y}`}
            cx={(star.x / 100) * width * 1.6 - width * 0.3}
            cy={geometry.horizon - (star.y / 100) * skyDepth}
            r={star.size}
          />
        ))}
      </g>
      <g
        className="map-moon"
        transform={`translate(${width - 40} ${geometry.horizon - skyDepth * 0.55})`}
      >
        <circle r="13" className="map-moon-halo" />
        <circle r="8.5" className="map-moon-disc" />
      </g>
      <path
        className="map-far-hills"
        d={`M${-width * 4} ${geometry.horizon + 2}${HILLS.map(([x, rise]) => `L${(x / 100) * width} ${geometry.horizon - rise}`).join('')}L${width * 5} ${geometry.horizon + 2}Z`}
      />
      <MapSkyline geometry={geometry} horizon={horizon} />
      <g className="map-drifts">
        {DRIFTS.map(([x, y, rx]) => (
          <ellipse
            key={`${x}-${y}`}
            className="map-drift"
            cx={(x / 100) * width}
            cy={(y / 100) * height}
            rx={rx}
            ry={rx * 0.32}
          />
        ))}
      </g>
    </g>
  )
}
