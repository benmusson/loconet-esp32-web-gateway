/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageTrack } from '@loconet-web-gateway/api'

/**
 * The same closed loop of pieces run the other way: from the same start, turned round, through the pieces in reverse,
 * each curve turning the other way.
 * @param track A closed loop of pieces.
 */
export default function reversePieces(track: VillageTrack): VillageTrack {
  return {
    ...track,
    start: { ...track.start, heading: (track.start.heading + 180) % 360 },
    segments: [...track.segments]
      .reverse()
      .map((segment) =>
        segment.kind === 'curve' ? { ...segment, turn: -segment.turn } : segment
      ),
  }
}
