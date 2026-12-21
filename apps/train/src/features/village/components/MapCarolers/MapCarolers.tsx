/* SPDX-License-Identifier: GPL-3.0-or-later */
const SINGERS: [number, string, 'hat' | 'bonnet'][] = [
  [-6, 'map-person-0', 'hat'],
  [0, 'map-person-1', 'bonnet'],
  [6, 'map-person-2', 'hat'],
]

/**
 * Three carolers in top hats and bonnets, standing on their base.
 */
export default function MapCarolers() {
  return (
    <g className="map-carolers">
      {SINGERS.map(([x, coat, headwear]) => (
        <g key={x} transform={`translate(${x} -6)`}>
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
    </g>
  )
}
