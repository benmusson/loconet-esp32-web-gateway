/* SPDX-License-Identifier: GPL-3.0-or-later */
/** Each core's load at one reading. */
export interface LoadPoint {
  at_us: number
  loads: number[]
}

/** How many readings of load the page keeps: five minutes at one every two seconds. */
export const LOAD_HISTORY_LENGTH = 150

/**
 * The load history with a new point added, the oldest dropped past the limit and everything dropped after a restart.
 * @param history The points so far, oldest first.
 * @param point The new point.
 */
export default function loadHistory(
  history: LoadPoint[],
  point: LoadPoint
): LoadPoint[] {
  const last = history.at(-1)
  const kept = last && point.at_us <= last.at_us ? [] : history
  return [...kept, point].slice(-LOAD_HISTORY_LENGTH)
}
