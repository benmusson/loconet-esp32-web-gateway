/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { FrameTiming } from './metrics/frameTiming.ts'

/**
 * How a project's browser runs: Chromium with its CPU slowed four times like a mid-range phone,
 * Chromium at full speed, or WebKit, which paints in software on a desktop.
 */
export type Engine = 'throttled' | 'chromium' | 'webkit'

const WEBKIT_FRAME_FACTOR = 4
const WEBKIT_WORST_FACTOR = 8

const frameBudget = (engine: Engine, reference: FrameTiming | null) => {
  if (engine === 'webkit') {
    const typical = Math.max(reference?.p95Ms ?? 16.7, 16.7)
    return {
      p95Ms: Math.round(typical * WEBKIT_FRAME_FACTOR),
      droppedPercent: 100,
      worstMs: Math.round(typical * WEBKIT_WORST_FACTOR),
    }
  }
  const throttled = engine === 'throttled'
  return {
    p95Ms: throttled ? 34 : 20,
    droppedPercent: throttled ? 10 : 5,
    worstMs: throttled ? 100 : 50,
  }
}

const appChangeBudget = {
  staleScrollFrames: 0,
  jumps: 0,
  finalScrollY: 0,
  backgroundChanges: 0,
  flashFrames: 0,
}

/**
 * What each scenario may cost before the run fails. Things that should never happen (a fixed bar
 * moving, a blank frame, a page left scrolled, a jump) are zero everywhere. Frame times on WebKit
 * are held to a multiple of a plain page's, measured on the same machine, and its dropped frames
 * are only reported, since software painting drops frames on any page. An idle page may do one
 * layout and style pass for each live message the gateway sends it, and nothing more. Between
 * the two apps the next document loads from nothing, so it is not timed or checked for blank
 * frames, and WebKit's screenshots show an empty white surface meanwhile, which Safari never
 * paints, so only Chromium's frames are checked for flashes there. Taking a
 * screenshot holds WebKit up for a frame or more, so page changes on WebKit are timed in one pass
 * and photographed in another.
 */
export const budgets = {
  scroll: (engine: Engine, reference: FrameTiming | null) => ({
    ...frameBudget(engine, reference),
    blockingMs: engine === 'throttled' ? 150 : 50,
    pinnedJumps: 0,
    cls: 0.01,
  }),
  navigation: (engine: Engine) => ({
    msToContent: engine === 'webkit' ? 600 : engine === 'throttled' ? 400 : 150,
    blankFrames: 0,
    ...appChangeBudget,
    blankScreens: 0,
  }),
  appChange: () => appChangeBudget,
  idle: (engine: Engine, messagesPerSecond: number) => ({
    layoutsPerSecond: 3 + messagesPerSecond,
    styleRecalcsPerSecond: 5 + messagesPerSecond,
    scriptMsPerSecond: engine === 'throttled' ? 40 : 10,
    mutationsPerSecond: 10 + 15 * messagesPerSecond,
    mainThreadAnimations: 0,
  }),
  viewport: () => ({
    anchorShiftPx: 1,
    cls: 0.01,
    canvasMismatches: 0,
  }),
}
