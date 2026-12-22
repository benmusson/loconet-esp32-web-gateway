/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageTrack } from '@loconet-web-gateway/api'

/**
 * An open track without its last piece. The first piece, which sets the way the track starts, stays.
 * @param track The open track.
 */
export default function removeLast(track: VillageTrack): VillageTrack {
  return track.segments.length <= 1
    ? track
    : { ...track, segments: track.segments.slice(0, -1) }
}
