/* SPDX-License-Identifier: GPL-3.0-or-later */
import mapTransform from '../../utils/mapTransform'
import offsetPoint from '../../utils/offsetPoint'
import trackPoint, { type TrackGeometry } from '../../utils/trackPoint'

function Reeds({ x, y }: { x: number; y: number }) {
  return (
    <g transform={mapTransform({ x, y })}>
      <ellipse className="map-drift" cx="0" cy="2" rx="9" ry="4" />
      <path className="map-reeds" d="M-4 1v-7M-1.5 2v-9M1 1v-6M3.5 2v-8" />
    </g>
  )
}

/**
 * A short frozen stream passing under a little stone bridge on the track, with reeds and snow
 * where it starts and ends.
 */
export default function MapRiver({
  fraction,
  geometry,
}: {
  fraction: number
  geometry: TrackGeometry
}) {
  const point = trackPoint(fraction, geometry)
  const outside = offsetPoint(fraction, 34, geometry)
  const inside = offsetPoint(fraction, -26, geometry)
  const stream = `M${outside.x.toFixed(1)} ${outside.y.toFixed(1)} L${inside.x.toFixed(1)} ${inside.y.toFixed(1)}`
  return (
    <g className="map-river" aria-hidden>
      <path className="map-river-water" d={stream} />
      <path className="map-river-ice" d={stream} />
      <Reeds x={outside.x} y={outside.y} />
      <Reeds x={inside.x} y={inside.y} />
      <g className="map-bridge" transform={mapTransform(point, point.angle)}>
        <rect
          className="map-bridge-deck"
          x="-14"
          y="-10"
          width="28"
          height="20"
          rx="2"
        />
        <rect
          className="map-parapet"
          x="-15"
          y="-13"
          width="30"
          height="3.4"
          rx="1"
        />
        <rect
          className="map-parapet"
          x="-15"
          y="9.6"
          width="30"
          height="3.4"
          rx="1"
        />
      </g>
    </g>
  )
}
