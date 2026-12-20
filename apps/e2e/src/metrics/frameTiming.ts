import type { FrameSample } from '../probe/index.ts'
import { deltas, percentile, round } from './stats.ts'

/** How evenly frames came while something moved. */
export interface FrameTiming {
  frames: number
  p50Ms: number
  p95Ms: number
  worstMs: number
  dropped: number
  droppedPercent: number
}

/** A 60 Hz display's frame interval. */
export const FRAME_MS = 1000 / 60

/**
 * The intervals ending in a frame on which the page had scrolled: the frames a person watching the
 * scroll sees, without the still frames before and after.
 * @param samples The frames recorded.
 */
export const scrollingIntervals = (samples: FrameSample[]) =>
  samples.flatMap((sample, index) =>
    index > 0 && sample.scrollY !== samples[index - 1].scrollY
      ? [sample.t - samples[index - 1].t]
      : []
  )

/**
 * The intervals between all the frames recorded.
 * @param samples The frames recorded.
 */
export const frameIntervals = (samples: FrameSample[]) =>
  deltas(samples.map((sample) => sample.t))

/**
 * Summarise frame intervals: typical and worst frame times, and how many display refreshes went
 * by without a new frame.
 * @param intervals Milliseconds between frames.
 */
export function frameTiming(intervals: number[]): FrameTiming {
  const missed = intervals.map((interval) =>
    Math.max(0, Math.round(interval / FRAME_MS) - 1)
  )
  const dropped = missed.reduce((sum, count) => sum + count, 0)
  const expected = intervals.length + dropped
  return {
    frames: intervals.length,
    p50Ms: round(percentile(intervals, 0.5)),
    p95Ms: round(percentile(intervals, 0.95)),
    worstMs: round(Math.max(0, ...intervals)),
    dropped,
    droppedPercent: expected ? round((dropped / expected) * 100) : 0,
  }
}
