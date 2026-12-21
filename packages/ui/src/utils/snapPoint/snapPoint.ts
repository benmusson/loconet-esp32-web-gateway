/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * A height in pixels as a Vaul snap point.
 * @param height The visible height.
 */
export default function snapPoint(height: number): string {
  return `${Math.round(height)}px`
}

/**
 * Which of `points` a Vaul snap point is, or 0 when it is none of them.
 * @param points The snap points.
 * @param point The snap point Vaul settled on.
 */
export function snapIndex(
  points: readonly string[],
  point: number | string | null
): number {
  return Math.max(0, points.indexOf(String(point)))
}
