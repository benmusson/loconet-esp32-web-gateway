/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageTrack } from '@loconet-web-gateway/api'

import closePieces from '../closePieces'
import mergePieces from '../mergePieces'
import piecesOnGround from '../piecesOnGround'
import { STRAIGHT_UNIT } from '../trackPieces'

/**
 * An open track built piece by piece closed into a loop: the straights lengthen or shorten as little as possible to
 * meet the start, or, where a one-unit straight is all that is in the way, it comes out. Neighbouring pieces that
 * can be one piece are joined. Null when it can't close.
 * @param track The open track, its end back at its start.
 */
export default function closeOpen(track: VillageTrack): VillageTrack | null {
  const shortOnes = track.segments.flatMap((segment, index) =>
    segment.kind === 'straight' && segment.length <= STRAIGHT_UNIT
      ? [index]
      : []
  )
  const tries = [
    track,
    ...shortOnes.map((index) => ({
      ...track,
      segments: track.segments.filter((_, at) => at !== index),
    })),
  ]
  for (const each of tries) {
    const closed = closePieces(each)
    const grounded = closed && piecesOnGround(mergePieces(closed))
    if (grounded) return grounded
  }
  return null
}
