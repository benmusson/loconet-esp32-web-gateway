/* SPDX-License-Identifier: GPL-3.0-or-later */

/** An element's edges in viewport pixels on one frame, and where it sticks if it is sticky or fixed. */
export interface Edges {
  top: number
  bottom: number
  stickTop: number | null
  stickBottom: number | null
}

/** What the page looked like on one animation frame. */
export interface FrameSample {
  t: number
  scrollY: number
  viewportHeight: number
  background: string
  contentHeight: number | null
  heading: { text: string; top: number } | null
  edges: Record<string, Edges | null>
}

/** A layout shift the browser reported. */
export interface ShiftEntry {
  t: number
  value: number
  hadRecentInput: boolean
  sources: string[]
}

/** A long animation frame, or a long task where those are not reported. */
export interface LongFrameEntry {
  t: number
  duration: number
  blocking: number
  causes: string[]
}

/**
 * What to look at on each frame while recording. carryOver starts the same recording in the next
 * document; sampleFrames false records no frames, since asking for a frame every vsync makes an
 * idle page do work it otherwise would not.
 */
export interface ProbeOptions {
  watch?: Record<string, string>
  content?: string
  heading?: string
  carryOver?: boolean
  sampleFrames?: boolean
}

/** One recording: frame times, samples and the entries reported meanwhile. */
export interface Recording {
  start: number
  end: number
  frames: number[]
  samples: FrameSample[]
  shifts: ShiftEntry[]
  longFrames: LongFrameEntry[]
  mutations: { count: number; targets: string[] }
  messages: number
  supports: { layoutShift: boolean; longAnimationFrame: boolean }
}

/** The probe the init script puts on `window.__smooth`. */
export interface Probe {
  start: (options: ProbeOptions) => void
  stop: () => Recording
}
