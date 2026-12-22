/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'

import flipPiece from '../flipPiece'
import trackLoop, { GAP } from '../trackLoop'

/**
 * The track with its loop running the other way from the same start: every piece of the loop turned round, and the
 * piece the loop used to end with moved first in the list, so the loop still starts where it did.
 * @param pieces The pieces.
 */
export default function reverseLoop(
  pieces: readonly TrackPiece[]
): TrackPiece[] {
  const { runs } = trackLoop(pieces)
  const loop = new Set(runs.map(({ piece }) => piece))
  const turned = pieces.map((piece, index) =>
    loop.has(index) ? flipPiece(piece) : piece
  )
  const first = runs[0]?.piece
  const last = [...runs].reverse().find(({ piece }) => piece !== GAP)?.piece
  if (first === undefined || last === undefined || first === last) return turned
  const swapped = [...turned]
  swapped[first] = turned[last]
  swapped[last] = turned[first]
  return swapped
}
