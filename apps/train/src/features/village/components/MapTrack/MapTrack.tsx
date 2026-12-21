/* SPDX-License-Identifier: GPL-3.0-or-later */
import loopPath from '../../utils/loopPath'
import type { TrackGeometry } from '../../utils/trackPoint'

/**
 * The track: a gravel bed, sleepers and two rails all the way round.
 */
export default function MapTrack({ geometry }: { geometry: TrackGeometry }) {
  const loop = loopPath(geometry)
  return (
    <g className="map-track" aria-hidden>
      <path className="map-track-bed" d={loop} />
      <path className="map-track-sleepers" d={loop} />
      <path className="map-track-rails" d={loop} />
      <path className="map-track-gap" d={loop} />
    </g>
  )
}
