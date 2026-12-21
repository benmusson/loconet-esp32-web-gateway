/* SPDX-License-Identifier: GPL-3.0-or-later */
import mapTransform from '../../utils/mapTransform'
import offsetPoint from '../../utils/offsetPoint'
import type { TrackGeometry } from '../../utils/trackPoint'
import zoneSpan from '../../utils/zoneSpan'

/**
 * Gas lamps along the line, one where each zone begins, each with a warm pool of light.
 */
export default function MapLamps({
  zoneCount,
  geometry,
}: {
  zoneCount: number
  geometry: TrackGeometry
}) {
  const lamps = Array.from({ length: zoneCount }, (_, index) =>
    offsetPoint(zoneSpan(index + 1, zoneCount).start, 16, geometry)
  )
  return (
    <g className="map-lamps" aria-hidden>
      {lamps.map((lamp) => (
        <g
          key={`${lamp.x.toFixed(1)}-${lamp.y.toFixed(1)}`}
          className="map-lamp"
          transform={mapTransform(lamp)}
        >
          <ellipse
            className="map-lamp-pool"
            cx="0"
            cy="4"
            rx="24"
            ry="11"
            fill="url(#map-glow)"
          />
          <path className="map-lamp-post" d="M0 4V-9" />
          <circle className="map-lamp-glow" cx="0" cy="-10" r="5.5" />
          <rect
            className="map-lamp-head"
            x="-1.6"
            y="-12.2"
            width="3.2"
            height="3.6"
            rx="0.5"
          />
        </g>
      ))}
    </g>
  )
}
