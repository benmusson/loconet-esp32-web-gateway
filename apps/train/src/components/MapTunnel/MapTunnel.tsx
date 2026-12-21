/* SPDX-License-Identifier: GPL-3.0-or-later */
import mapTransform from '../../utils/mapTransform'
import offsetPoint from '../../utils/offsetPoint'
import stretchPath from '../../utils/stretchPath'
import type { TrackGeometry } from '../../utils/trackPoint'
import tunnelStretch from '../../utils/tunnelStretch'

/**
 * A snowy hill over a stretch of track, covering the rails between the tunnel's two portals.
 */
export default function MapTunnel({
  center,
  geometry,
}: {
  center: number
  geometry: TrackGeometry
}) {
  const { from, to } = tunnelStretch(center, geometry)
  const mound = offsetPoint(center, 8, geometry)
  return (
    <g className="map-tunnel" aria-hidden>
      <path className="map-tunnel-bank" d={stretchPath(from, to, geometry)} />
      <g transform={mapTransform(mound)}>
        <ellipse className="map-tunnel-shadow" rx="36" ry="21" />
        <ellipse className="map-tunnel-mound" rx="34" ry="19" />
        <path
          className="map-tunnel-snow"
          d="M-31 -3C-25 -18 25 -18 31 -3Q25 1 19 -2Q13 3 7 -1Q1 4 -5 -1Q-11 3 -17 -2Q-24 1 -31 -3Z"
        />
        <path className="map-tunnel-pine" d="M-12 -4l5-12 5 12Z" />
        <path className="map-tunnel-pine" d="M6 -2l4-10 4 10Z" />
        <path className="map-tunnel-rocks" d="M-14 8l4-3 3 3M8 10l4-4 4 4" />
      </g>
    </g>
  )
}
