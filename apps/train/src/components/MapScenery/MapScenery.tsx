import { TRACK } from '../../utils/trackPoint'

const TREES: [number, number, number][] = [
  [22, 36, 1],
  [40, 196, 0.8],
  [336, 30, 0.9],
  [320, 200, 1.1],
  [126, 116, 0.7],
  [236, 118, 0.8],
]

const HOUSES: [number, number][] = [
  [150, 104],
  [210, 104],
]

/**
 * Decorative trees and houses around the village. Hidden from screen readers.
 */
export default function MapScenery() {
  return (
    <g className="map-scenery" aria-hidden>
      <rect
        className="map-ground"
        x="0"
        y="0"
        width={TRACK.width}
        height={TRACK.height}
        rx="14"
      />
      {TREES.map(([x, y, scale]) => (
        <g
          key={`${x}-${y}`}
          className="map-tree"
          transform={`translate(${x} ${y}) scale(${scale})`}
        >
          <path d="M0 -16 9 -2H4L11 8H-11L-4 -2H-9Z" />
          <rect x="-1.5" y="8" width="3" height="4" />
        </g>
      ))}
      {HOUSES.map(([x, y]) => (
        <g
          key={`${x}-${y}`}
          className="map-house"
          transform={`translate(${x} ${y})`}
        >
          <path d="M-8 0 0 -8 8 0V9H-8Z" />
          <rect className="map-window" x="-3" y="2" width="6" height="4" />
        </g>
      ))}
    </g>
  )
}
