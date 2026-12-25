/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece, VillageTrack } from '@loconet-web-gateway/api'

import type { MapPoint } from '../../../../utils/geometry'
import pieceEnds, { type PieceEnd } from '../../../track/utils/pieceEnds'
import trackLoop from '../../../track/utils/trackLoop'
import { gapPoints } from '../../../track/utils/trackPath'
import type { LayoutPick } from '../layoutHit'

/** What the editor marks on the track: the picked piece, pieces left out of the loop, free ends and the gap. */
export interface TrackOverlay {
  picked: TrackPiece | null
  extras: TrackPiece[]
  free: PieceEnd[]
  gap: MapPoint[] | null
}

/**
 * What to mark on the track: the piece picked, if a piece is, the pieces the loop leaves out, every end joined to
 * nothing, and the gap where the loop doesn't meet.
 * @param track The track.
 * @param picked What is picked on the layout.
 */
export default function trackOverlay(
  track: VillageTrack,
  picked: LayoutPick | null
): TrackOverlay {
  const { pieces } = track
  const loop = trackLoop(pieces)
  const ends = pieceEnds(pieces)
  return {
    picked: picked?.kind === 'piece' ? (pieces[picked.index] ?? null) : null,
    extras: loop.extras.map((index) => pieces[index]),
    free: loop.free.map((index) => ends[index]),
    gap: gapPoints(pieces, loop.runs),
  }
}
