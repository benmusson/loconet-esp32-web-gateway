/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageTrack } from '@loconet-web-gateway/api'

import trackLoop from '../trackLoop'

/**
 * What is wrong with the track, in words: that its pieces don't close a loop, and how many pieces lie outside the
 * loop. Empty when the pieces close one loop and nothing else.
 * @param track The track.
 */
export default function trackProblems(track: VillageTrack): string[] {
  const { closed, extras } = trackLoop(track.pieces)
  const problems: string[] = []
  if (!closed) problems.push('The track isn’t a closed loop')
  if (extras.length === 1) problems.push('1 piece isn’t part of the loop')
  if (extras.length > 1) {
    problems.push(`${extras.length} pieces aren’t part of the loop`)
  }
  return problems
}
