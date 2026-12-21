/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { FrameSample } from '../probe/index.ts'
import { round } from './stats.ts'

/** How a page change looked, frame by frame. */
export interface TransitionSummary {
  msToContent: number | null
  blankFrames: number
  staleScrollFrames: number
  jumps: number
  jumpPx: number
  finalScrollY: number
  backgroundChanges: number
}

const TOLERANCE_PX = 1

const isBlank = (sample: FrameSample, finalHeight: number) =>
  sample.heading === null && (sample.contentHeight ?? 0) < finalHeight * 0.5

const backgroundChanges = (samples: FrameSample[]) =>
  samples.filter(
    (sample, index) =>
      index > 0 && sample.background !== samples[index - 1].background
  ).length

function headingJumps(samples: FrameSample[]) {
  let jumps = 0
  let jumpPx = 0
  for (let i = 1; i < samples.length; i++) {
    const before = samples[i - 1].heading
    const after = samples[i].heading
    if (!before || !after || before.text !== after.text) continue
    const moved = Math.abs(after.top - before.top)
    if (moved <= TOLERANCE_PX) continue
    jumps++
    jumpPx += moved
  }
  return { jumps, jumpPx: round(jumpPx) }
}

/**
 * Read the frames recorded across a page change: how long the new page took to show, frames with
 * no page at all, frames showing the new page before the scroll position settled, the new page's
 * heading moving once shown, and the background changing colour.
 * @param samples Frames from the tap to well after the page settled.
 * @param tappedAt When the tap happened, on the page's clock.
 */
export function transitionSummary(
  samples: FrameSample[],
  tappedAt: number
): TransitionSummary {
  const final = samples.at(-1)
  if (!final) {
    return {
      msToContent: null,
      blankFrames: 0,
      staleScrollFrames: 0,
      jumps: 0,
      jumpPx: 0,
      finalScrollY: 0,
      backgroundChanges: 0,
    }
  }
  const target = final.heading?.text
  const shownAt = samples.findIndex(
    (sample) => target !== undefined && sample.heading?.text === target
  )
  const shown = shownAt < 0 ? [] : samples.slice(shownAt)
  const waiting = shownAt < 0 ? samples : samples.slice(0, shownAt)
  return {
    msToContent: shownAt < 0 ? null : round(samples[shownAt].t - tappedAt),
    blankFrames: waiting.filter((sample) =>
      isBlank(sample, final.contentHeight ?? 0)
    ).length,
    staleScrollFrames: shown.filter(
      (sample) => Math.abs(sample.scrollY - final.scrollY) > TOLERANCE_PX
    ).length,
    ...headingJumps(shown),
    finalScrollY: round(final.scrollY),
    backgroundChanges: backgroundChanges(samples),
  }
}
