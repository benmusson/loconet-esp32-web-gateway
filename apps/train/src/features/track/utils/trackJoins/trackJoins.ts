/* SPDX-License-Identifier: GPL-3.0-or-later */
import { distance, normalizeHeading } from '../../../../utils/geometry'
import type { PieceEnd } from '../pieceEnds'

/** How close two ends must be to join, in map units. */
export const JOIN_REACH = 2

/** How far from facing each other two ends may turn and still join, in degrees. */
export const JOIN_TURN = 4

/**
 * How far one heading is from facing the other, in degrees from 0 to 180.
 * @param a One heading.
 * @param b The other.
 */
export function offFacing(a: number, b: number): number {
  return Math.abs(normalizeHeading(a - b) - 180)
}

/**
 * Which ends meet: each end's partner by index, or null where it is free. Two ends of different pieces join when they
 * are within JOIN_REACH of each other and face each other within JOIN_TURN; an end joins only its nearest.
 * @param ends Every end, as pieceEnds gives them.
 */
export default function trackJoins(
  ends: readonly PieceEnd[]
): (number | null)[] {
  const pairs: { a: number; b: number; distance: number }[] = []
  ends.forEach((a, i) => {
    ends.forEach((b, j) => {
      if (j <= i || a.piece === b.piece) return
      const apart = distance(a, b)
      if (apart <= JOIN_REACH && offFacing(a.heading, b.heading) <= JOIN_TURN) {
        pairs.push({ a: i, b: j, distance: apart })
      }
    })
  })
  const partners: (number | null)[] = ends.map(() => null)
  for (const { a, b } of pairs.sort((p, q) => p.distance - q.distance)) {
    if (partners[a] !== null || partners[b] !== null) continue
    partners[a] = b
    partners[b] = a
  }
  return partners
}
