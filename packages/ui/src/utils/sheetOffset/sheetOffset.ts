/* SPDX-License-Identifier: GPL-3.0-or-later */
import rubberBand from '../rubberBand'

const STRETCH = 72

/**
 * How far down a sheet sits while dragged, in pixels from fully open: free between its lowest and
 * highest detents (or all the way down when it can close), with a rubber band beyond them.
 * @param raw Where the finger would put it.
 * @param detents The heights the sheet can rest at, lowest first.
 * @param dismissible Whether it may be dragged away.
 */
export default function sheetOffset(
  raw: number,
  detents: number[],
  dismissible: boolean
): number {
  const tallest = Math.max(0, ...detents)
  const top = tallest - (detents[detents.length - 1] ?? 0)
  const bottom = dismissible ? tallest : tallest - (detents[0] ?? 0)
  if (raw < top) return top + rubberBand(raw - top, STRETCH)
  if (raw > bottom) return bottom + rubberBand(raw - bottom, STRETCH)
  return raw
}
