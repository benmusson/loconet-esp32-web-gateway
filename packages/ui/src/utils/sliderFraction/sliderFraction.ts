/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * The share of the range from `min` to `max` that `value` covers, from 0 to 1.
 */
export default function sliderFraction(
  value: number,
  min: number,
  max: number
): number {
  if (max <= min) return 0
  return Math.min(1, Math.max(0, (value - min) / (max - min)))
}
