/* SPDX-License-Identifier: GPL-3.0-or-later */
const PROJECTION_MS = 160

/** What a released sheet does: settle at a detent, or close. */
export type DetentChoice = number | 'close'

/**
 * Where a sheet should settle when let go: the detent nearest to where it was heading, judged a
 * moment ahead at the speed it was flung, so a quick flick moves on a step. A dismissible sheet
 * flung below half its lowest detent closes.
 * @param detents The heights the sheet can rest at, lowest first, in pixels.
 * @param height The sheet's visible height when let go.
 * @param velocity How fast it was growing when let go, in pixels per millisecond; negative while
 * shrinking.
 * @param dismissible Whether the sheet may close.
 */
export default function nearestDetent(
  detents: number[],
  height: number,
  velocity: number,
  dismissible = false
): DetentChoice {
  const projected = height + velocity * PROJECTION_MS
  if (dismissible && projected < (detents[0] ?? 0) / 2) return 'close'
  let best = 0
  detents.forEach((detent, index) => {
    if (Math.abs(detent - projected) < Math.abs(detents[best] - projected)) {
      best = index
    }
  })
  return best
}
