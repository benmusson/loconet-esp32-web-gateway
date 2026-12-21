/* SPDX-License-Identifier: GPL-3.0-or-later */
const STIFFNESS = 0.55

/**
 * How far something dragged past its limit moves: less and less the further it goes, as
 * scrolling past the end does on iOS.
 * @param overshoot How far the finger went past the limit, in pixels.
 * @param range The distance the drag eases towards and never reaches.
 */
export default function rubberBand(overshoot: number, range: number): number {
  if (overshoot === 0 || range <= 0) return 0
  const sign = Math.sign(overshoot)
  const distance = Math.abs(overshoot)
  return sign * range * (1 - 1 / ((distance * STIFFNESS) / range + 1))
}
