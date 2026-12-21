/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackGeometry } from '../../utils/trackPoint'

export interface MapPathsProps {
  geometry: TrackGeometry
  to: { x: number; y: number }[]
}

/**
 * Cobbled paths from the village square out to each station, crossing the line.
 */
export default function MapPaths({ geometry, to }: MapPathsProps) {
  const from = { x: geometry.centerX, y: geometry.centerY + 14 }
  return (
    <g className="map-paths" aria-hidden>
      {to.map((end) => {
        const d = `M${from.x.toFixed(1)} ${from.y.toFixed(1)} Q${((from.x + end.x) / 2).toFixed(1)} ${(from.y + 10).toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`
        return (
          <g key={`${end.x.toFixed(1)}-${end.y.toFixed(1)}`}>
            <path className="map-path-bed" d={d} />
            <path className="map-path-stones" d={d} />
          </g>
        )
      })}
    </g>
  )
}
