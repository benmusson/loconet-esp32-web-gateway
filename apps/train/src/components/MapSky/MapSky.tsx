import type { TrackGeometry } from '../../utils/trackPoint'
import MapSkyline from '../MapSkyline'

const STARS = Array.from({ length: 26 }, (_, index) => ({
  x: (index * 97) % 100,
  y: (index * 37) % 100,
  size: 0.6 + (index % 3) * 0.35,
}))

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

const FLAKES = Array.from({ length: 18 }, (_, index) => ({
  x: (index * 53) % 100,
  delay: -((index * 7) % 13),
  duration: 10 + (index % 5) * 2,
  size: 1 + (index % 3) * 0.5,
}))

/**
 * The scene behind the village: a night sky with a moon and stars over the rooftops of the town,
 * snowy ground with soft drifts (a bright winter day in the light theme) and falling snow.
 * Decorative.
 */
export default function MapSky({ geometry }: { geometry: TrackGeometry }) {
  const { width, height } = geometry
  const horizon = geometry.vertical ? 0.07 : 0.16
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
      <rect width={width} height={height} fill="url(#map-backdrop)" />
      <g className="map-stars">
        {STARS.map((star) => (
          <circle
            key={`${star.x}-${star.y}`}
            cx={(star.x / 100) * width}
            cy={(star.y / 100) * height * horizon}
            r={star.size}
          />
        ))}
      </g>
      <g
        className="map-moon"
        transform={`translate(${width - 34} ${Math.max(18, height * horizon * 0.45)})`}
      >
        <circle r="13" className="map-moon-halo" />
        <circle r="8.5" className="map-moon-disc" />
      </g>
      <MapSkyline geometry={geometry} horizon={horizon + 0.02} />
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
      <g className="map-snow">
        {FLAKES.map((flake) => (
          <circle
            key={`flake-${flake.x}`}
            className="map-flake"
            cx={(flake.x / 100) * width}
            cy="-6"
            r={flake.size}
            style={{
              animationDelay: `${flake.delay}s`,
              animationDuration: `${flake.duration}s`,
            }}
          />
        ))}
      </g>
    </g>
  )
}
