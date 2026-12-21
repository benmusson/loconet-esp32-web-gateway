/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { SpotReport } from '../../../../store/trainReducer'
import type { LearnedSpot } from '../learnSpots'

/**
 * Whether the learning lap has gone all the way round: the train has arrived at the first spot
 * again after the last new spot was found.
 * @param learned The spots learned so far, in order.
 * @param seen Recent reports of a train arriving at a spot, oldest first.
 */
export default function learnedLapComplete(
  learned: readonly LearnedSpot[],
  seen: readonly SpotReport[]
): boolean {
  if (learned.length < 2) return false
  const first = learned[0].address
  const last = learned[learned.length - 1].at
  return seen.some((report) => report.address === first && report.at > last)
}
