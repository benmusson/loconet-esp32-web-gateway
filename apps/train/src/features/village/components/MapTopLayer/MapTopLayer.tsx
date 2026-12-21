/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackGeometry } from '../../utils/trackPoint'
import MapTunnelPortals from '../MapTunnelPortals'

export interface MapTopLayerProps {
  geometry: TrackGeometry
  tunnels: number[]
  lost: 'locating' | 'stopped' | null
}

/**
 * What the map draws over the train, in the map's own units: the tunnels' portals, so the train
 * slips inside, and a note while the train has not been found.
 */
export default function MapTopLayer({
  geometry,
  tunnels,
  lost,
}: MapTopLayerProps) {
  return (
    <svg
      className="map-top-layer"
      viewBox={`0 0 ${geometry.width} ${geometry.height}`}
      aria-hidden
    >
      {tunnels.map((center) => (
        <MapTunnelPortals key={center} center={center} geometry={geometry} />
      ))}
      {lost && (
        <g className="map-lost">
          <rect
            x={geometry.centerX - 84}
            y={geometry.centerY - 70}
            width="168"
            height="34"
            rx="17"
          />
          <text x={geometry.centerX} y={geometry.centerY - 52}>
            {lost === 'locating'
              ? 'Finding the train…'
              : 'Start the trains to find it'}
          </text>
        </g>
      )}
    </svg>
  )
}
