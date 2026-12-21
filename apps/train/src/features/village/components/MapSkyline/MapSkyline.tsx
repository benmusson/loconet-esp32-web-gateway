/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackGeometry } from '../../utils/trackPoint'

interface Roof {
  x: number
  width: number
  height: number
  steeple: boolean
}

function roofs(from: number, to: number): Roof[] {
  const result: Roof[] = []
  let x = from - 4
  let index = 0
  while (x < to) {
    const span = 14 + ((index * 7) % 13)
    const height = 9 + ((index * 5) % 9)
    result.push({ x, width: span, height, steeple: index % 9 === 4 })
    x += span - 1
    index++
  }
  return result
}

/**
 * The rest of the town along the horizon: rows of rooftops with chimneys, a steeple and lit
 * windows, running on past both sides of the drawing. Plain shapes, drawn once.
 */
export default function MapSkyline({
  geometry,
  horizon,
}: {
  geometry: TrackGeometry
  horizon: number
}) {
  const base = geometry.height * horizon + 2
  return (
    <g className="map-skyline" aria-hidden>
      {roofs(-geometry.width, geometry.width * 2).map((roof, index) => {
        const top = base - roof.height
        const peak = top - roof.width * 0.35
        const mid = roof.x + roof.width / 2
        return (
          <g key={`${roof.x}`}>
            <path
              className="map-skyline-house"
              d={`M${roof.x} ${base}V${top}L${mid} ${peak}L${roof.x + roof.width} ${top}V${base}Z`}
            />
            {index % 3 === 0 && (
              <rect
                className="map-skyline-house"
                x={roof.x + roof.width * 0.7}
                y={peak - 3}
                width="2.5"
                height="7"
              />
            )}
            {roof.steeple && (
              <path
                className="map-skyline-house"
                d={`M${mid - 3} ${top}V${peak - 6}L${mid} ${peak - 20}L${mid + 3} ${peak - 6}V${top}Z`}
              />
            )}
            {index % 2 === 0 && (
              <rect
                className="map-skyline-window"
                x={mid - 1.2}
                y={top + 2.5}
                width="2.4"
                height="2.4"
              />
            )}
            {index % 4 === 1 && (
              <rect
                className="map-skyline-window"
                x={roof.x + 3}
                y={top + 4}
                width="2"
                height="2"
              />
            )}
          </g>
        )
      })}
    </g>
  )
}
