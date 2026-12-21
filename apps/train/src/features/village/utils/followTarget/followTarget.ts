/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Direction } from '@loconet-web-gateway/api'

import loopGap from '../loopGap'

const FAR_BEHIND = 0.25
const CATCH_UP_MS = 200

export interface FollowStart {
  shown: number | null
  target: number
  direction: Direction
}

/**
 * Where to draw a train that follows a moving target smoothly, only in the way it is heading,
 * from where it was drawn when the target last changed. A target ahead is caught up in about a
 * fifth of a second; one slightly behind (a cautious estimate) holds the train still until it
 * passes; one far away, such as after a reconnect, moves the train there at once.
 * @param start Where the train was drawn, the target then, and the way it is heading.
 * @param target Where the train should be now, as a fraction of the loop.
 * @param elapsedMs Time since the start.
 */
export default function followTarget(
  { shown, target: first, direction }: FollowStart,
  target: number,
  elapsedMs: number
): number {
  if (shown === null) return target
  const lead = loopGap(shown, first, direction)
  if (Math.abs(lead) > FAR_BEHIND) return target
  const sign = direction === 'reverse' ? -1 : 1
  if (lead > 0) return target - sign * lead * Math.exp(-elapsedMs / CATCH_UP_MS)
  return loopGap(shown, target, direction) < 0 ? shown : target
}
