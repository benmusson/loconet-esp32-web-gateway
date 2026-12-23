/* SPDX-License-Identifier: GPL-3.0-or-later */
import { distance, headingDelta } from '../../../../utils/geometry'
import type { TrackPose } from '../trackPose'

const CLOSE_ENOUGH = 0.5
const SAME_WAY = 0.5

/**
 * How far the end of the loop's pieces is from its start, or null when they meet running the same way and need no
 * piece to close the loop.
 * @param end Where the last piece ends.
 * @param start Where the loop starts.
 */
export default function closingGap(
  end: TrackPose,
  start: TrackPose
): number | null {
  const gap = distance(end, start)
  const turn = Math.abs(headingDelta(end.heading, start.heading))
  return gap < CLOSE_ENOUGH && turn < SAME_WAY ? null : gap
}
