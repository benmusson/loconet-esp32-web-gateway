/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { SpotReport } from '../../../../store/trainReducer'

export type LearnedSpot = SpotReport

/**
 * The track spots in the order the train reached them since a lap started: each spot once, at
 * the time it first saw the train arrive.
 * @param seen Recent reports of a train arriving at a spot, oldest first.
 * @param since The gateway time the lap started, in ms since it started.
 */
export default function learnSpots(
  seen: readonly SpotReport[],
  since: number
): LearnedSpot[] {
  const learned: LearnedSpot[] = []
  for (const report of seen) {
    if (report.at < since) continue
    if (learned.some((spot) => spot.address === report.address)) continue
    learned.push(report)
  }
  return learned
}
