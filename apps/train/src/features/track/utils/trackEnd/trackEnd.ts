/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageTrack } from '@loconet-web-gateway/api'

import segmentPoints from '../segmentPoints'
import type { TrackPose } from '../trackPose'

/**
 * Where a track's pieces end and which way they run there, laid one after another from its start.
 * @param track The track.
 */
export default function trackEnd(track: VillageTrack): TrackPose {
  return track.segments.reduce<TrackPose>(
    (pose, segment) => segmentPoints(pose, segment).end,
    track.start
  )
}
