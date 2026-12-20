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

const offsetFrom = (anchor: Anchor, sample: FrameSample, name: string) => {
  const edges = sample.edges[name]
  if (!edges) return null
  return anchor === 'top' ? edges.top : sample.viewportHeight - edges.bottom
}

/**
 * Count the frames on which a fixed or sticky element moved against its edge of the viewport by
 * something other than the scroll. A stuck element does not move; one that has come unstuck moves
 * exactly with the page; anything else is a jump.
 * @param samples The frames recorded.
 * @param name The element's name in the samples.
 * @param anchor The edge it holds to.
 */
export function elementJumps(
  samples: FrameSample[],
  name: string,
  anchor: Anchor
): ElementJumps {
  let jumps = 0
  let worstPx = 0
  for (let i = 1; i < samples.length; i++) {
    const before = offsetFrom(anchor, samples[i - 1], name)
    const after = offsetFrom(anchor, samples[i], name)
    if (before === null || after === null) continue
    const moved = after - before
    const scrolled = samples[i].scrollY - samples[i - 1].scrollY
    const unexplained = Math.min(
      Math.abs(moved),
      Math.abs(moved + scrolled),
      Math.abs(moved - scrolled)
    )
    if (unexplained <= TOLERANCE_PX) continue
    jumps++
    worstPx = Math.max(worstPx, unexplained)
  }
  return { jumps, worstPx: round(worstPx) }
}
