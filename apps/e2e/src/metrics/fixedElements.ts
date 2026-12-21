/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { FrameSample } from '../probe/index.ts'
import { round } from './stats.ts'

/** Which viewport edge a fixed or sticky element holds to. */
export type Anchor = 'top' | 'bottom'

/** How much a fixed or sticky element moved when it should not have. */
export interface ElementJumps {
  jumps: number
  worstPx: number
}

const TOLERANCE_PX = 1

const restingOffset = (
  anchor: Anchor,
  samples: FrameSample[],
  name: string
) => {
  const edges = samples.find((sample) => sample.edges[name])?.edges[name]
  return (anchor === 'top' ? edges?.stickTop : edges?.stickBottom) ?? null
}

const offsetFrom = (anchor: Anchor, sample: FrameSample, name: string) => {
  const edges = sample.edges[name]
  if (!edges) return null
  return anchor === 'top' ? edges.top : sample.viewportHeight - edges.bottom
}

const near = (value: number, target: number | null) =>
  target !== null && Math.abs(value - target) <= TOLERANCE_PX

/**
 * Count the frames on which a fixed or sticky element moved against its edge of the viewport by
 * something other than the scroll. A stuck element does not move; one that has come unstuck moves
 * exactly with the page; one that sticks or comes unstuck during a frame moves part of the way
 * the page moves, to or from the offset its CSS sticks it at; anything else is a jump.
 * @param samples The frames recorded.
 * @param name The element's name in the samples.
 * @param anchor The edge it holds to.
 */
export function elementJumps(
  samples: FrameSample[],
  name: string,
  anchor: Anchor
): ElementJumps {
  const offsets = samples.map((sample) => offsetFrom(anchor, sample, name))
  const resting = restingOffset(anchor, samples, name)
  let jumps = 0
  let worstPx = 0
  for (let i = 1; i < samples.length; i++) {
    const before = offsets[i - 1]
    const after = offsets[i]
    if (before === null || after === null) continue
    const moved = after - before
    const scrolled = samples[i].scrollY - samples[i - 1].scrollY
    const unexplained = Math.min(
      Math.abs(moved),
      Math.abs(moved + scrolled),
      Math.abs(moved - scrolled)
    )
    if (unexplained <= TOLERANCE_PX) continue
    const withPage = (anchor === 'top' ? -moved : moved) * scrolled > 0
    const sticking =
      withPage &&
      (near(before, resting) || near(after, resting)) &&
      Math.abs(moved) <= Math.abs(scrolled) + TOLERANCE_PX
    if (sticking) continue
    jumps++
    worstPx = Math.max(worstPx, unexplained)
  }
  return { jumps, worstPx: round(worstPx) }
}
