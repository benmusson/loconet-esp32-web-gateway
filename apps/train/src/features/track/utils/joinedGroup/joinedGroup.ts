/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'

import pieceEnds from '../pieceEnds'
import trackJoins from '../trackJoins'

/**
 * A piece and every piece joined to it, directly or through others.
 * @param pieces The pieces.
 * @param index The piece.
 */
export default function joinedGroup(
  pieces: readonly TrackPiece[],
  index: number
): number[] {
  const partners = trackJoins(pieceEnds(pieces))
  const found = new Set([index])
  const waiting = [index]
  while (waiting.length > 0) {
    const piece = waiting.pop() as number
    for (const side of [0, 1]) {
      const partner = partners[piece * 2 + side]
      const next = partner === null ? null : Math.floor(partner / 2)
      if (next !== null && !found.has(next)) {
        found.add(next)
        waiting.push(next)
      }
    }
  }
  return [...found].sort((a, b) => a - b)
}
