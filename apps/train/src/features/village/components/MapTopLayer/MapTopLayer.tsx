/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackGeometry } from '../../utils/trackPoint'

export interface MapTopLayerProps {
  geometry: TrackGeometry
  viewBox: string
  lost: 'locating' | 'stopped' | null
}

/**
 * What the map draws over the train, in the map's own units: a note in the middle of the village
 * while the train has not been found.
 */
export default function MapTopLayer({
  geometry,
  viewBox,
  lost,
}: MapTopLayerProps) {
  const x = geometry.width / 2
  const y = geometry.height / 2
  return (
    <svg className="map-top-layer" viewBox={viewBox} aria-hidden>
      {lost && (
        <g className="map-lost">
          <rect x={x - 84} y={y - 17} width="168" height="34" rx="17" />
          <text x={x} y={y + 1}>
            {lost === 'locating'
              ? 'Finding the train…'
              : 'Start the train to find it'}
          </text>
        </g>
      )}
    </svg>
  )
}
