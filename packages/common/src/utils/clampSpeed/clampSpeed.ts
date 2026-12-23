/* SPDX-License-Identifier: GPL-3.0-or-later */
export const SPEED_MAX = 126

/**
 * A throttle speed limited to 0..limit and rounded to a whole step.
 * @param speed Any number.
 * @param limit The highest speed allowed, 126 unless lower.
 */
export default function clampSpeed(speed: number, limit = SPEED_MAX): number {
  return Math.min(limit, Math.max(0, Math.round(speed)))
}
