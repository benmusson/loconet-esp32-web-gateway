/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageTrack } from '@loconet-web-gateway/api'

import trackEnd from '../trackEnd'
import { STRAIGHT_UNIT, TURN_STEP } from '../trackPieces'

/**
 * Whether an open track's end has come back round to its start: within about one straight unit of it, running the
 * same way within one step.
 * @param track The open track.
 */
export default function closeable(track: VillageTrack): boolean {
  if (track.segments.length < 2) return false
  const end = trackEnd(track)
  const gap = Math.hypot(end.x - track.start.x, end.y - track.start.y)
  const turn = Math.abs(((end.heading - track.start.heading + 540) % 360) - 180)
  return gap <= STRAIGHT_UNIT * 1.5 && turn <= TURN_STEP
}
