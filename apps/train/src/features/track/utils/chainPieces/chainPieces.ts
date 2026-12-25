/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'

import { closingPiece } from '../chainPath'
import closingGap from '../closingGap'
import placedPiece from '../placedPiece'
import segmentPoints from '../segmentPoints'
import type { TrackChain } from '../trackChain'
import type { TrackPose } from '../trackPose'

/**
 * A run laid from a start, such as a fitted drawing, as pieces that each lie where they are, every one joined to the
 * next and the last back to the first, with a flex piece across any gap left at the end.
 * @param chain The run.
 */
export default function chainPieces(chain: TrackChain): TrackPiece[] {
  const pieces: TrackPiece[] = []
  let pose: TrackPose = chain.start
  for (const segment of chain.segments) {
    pieces.push(placedPiece(pose, segment))
    pose = segmentPoints(pose, segment).end
  }
  const gap = closingGap(pose, chain.start)
  if (gap !== null && pieces.length > 0) {
    pieces.push(placedPiece(pose, closingPiece(chain.start, gap)))
  }
  return pieces
}
