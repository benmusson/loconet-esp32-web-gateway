/* SPDX-License-Identifier: GPL-3.0-or-later */
import squareLayout, { TREE_LIGHTS } from '../../utils/squareLayout'
import type { TrackGeometry } from '../../utils/trackPoint'

const SINGERS: [number, string, 'hat' | 'bonnet'][] = [
  [-30, 'map-person-0', 'hat'],
  [-23, 'map-person-1', 'bonnet'],
  [-16, 'map-person-2', 'hat'],
]

/**
 * The village square inside the loop: cobbles, a tall Christmas tree with its lights, a gas
 * lamp, carolers in top hats and bonnets, and a little frozen pond for the skaters.
 */
export default function MapSquare({ geometry }: { geometry: TrackGeometry }) {
  const { origin, rink, stalls } = squareLayout(geometry)
  return (
    <g
      className="map-square"
      transform={`translate(${origin.x} ${origin.y})`}
      aria-hidden
    >
      <g transform={`translate(${rink.x} ${rink.y})`}>
        <ellipse className="map-pond" cx="0" cy="0" rx="22" ry="10" />
        <path className="map-pond-shine" d="M-13 -2q8-4 16-3" />
      </g>
      <ellipse className="map-cobbles" cx="0" cy="10" rx="54" ry="20" />
      <ellipse className="map-railing" cx="0" cy="10" rx="58" ry="23" />
      {stalls.map(([x, y, colour]) => (
        <g key={x} className="map-stall" transform={`translate(${x} ${y})`}>
          <rect
            className="map-stall-counter"
            x="-7"
            y="0"
            width="14"
            height="6"
          />
          <path
            className={`map-stall-awning ${colour}`}
            d="M-8.5 0 -6.5 -5H6.5L8.5 0Z"
          />
          <circle className="map-lamp-glow" cx="0" cy="2" r="5" />
        </g>
      ))}
      <g className="map-big-tree">
        <path
          className="map-tree-leaves"
          d="M0 -34 13 -16H7L17 0H10L21 14H-21L-10 0H-17L-7 -16H-13Z"
        />
        <path className="map-tree-snow" d="M0 -34 5 -27H-5Z" />
        <rect className="map-tree-trunk" x="-2.5" y="14" width="5" height="5" />
        <path
          className="map-star"
          d="M0 -40l1.6 3.4 3.6.4-2.7 2.4.8 3.6L0 -32l-3.3 1.8.8-3.6-2.7-2.4 3.6-.4Z"
        />
        {TREE_LIGHTS.map(([x, y], index) => (
          <circle
            key={`${x}-${y}`}
            className={`map-bauble map-bauble-${index % 4}`}
            cx={x}
            cy={y}
            r="1.6"
          />
        ))}
      </g>
      {SINGERS.map(([x, coat, headwear]) => (
        <g key={x} className="map-caroler" transform={`translate(${x} 18)`}>
          <path className={coat} d="M-2.6 6 -2 -1h4L2.6 6Z" />
          <circle className="map-face" cx="0" cy="-3" r="1.8" />
          {headwear === 'hat' ? (
            <path
              className="map-tophat"
              d="M-2.4 -4.4h4.8M-1.5 -4.4V-8h3v3.6"
            />
          ) : (
            <path className="map-bonnet" d="M-2.3 -3a2.3 2.3 0 0 1 4.6 0Z" />
          )}
        </g>
      ))}
      <g className="map-lamp" transform="translate(32 16)">
        <path className="map-lamp-post" d="M0 6V-14" />
        <circle className="map-lamp-glow" cx="0" cy="-15" r="6" />
        <rect
          className="map-lamp-head"
          x="-1.8"
          y="-17.5"
          width="3.6"
          height="4"
          rx="0.6"
        />
      </g>
    </g>
  )
}
