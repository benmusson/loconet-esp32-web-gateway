/* SPDX-License-Identifier: GPL-3.0-or-later */
/** The whole numbers a stepper moves through. */
export interface StepRange {
  min: number
  max: number
  step?: number
}

/**
 * The next value one step up or down from a value, landing on a multiple of the step and kept
 * within the range. A value that is not a number starts again from the lowest.
 * @param value The value now.
 * @param direction 1 for up, -1 for down.
 * @param range The lowest and highest values and the size of a step.
 */
export default function stepValue(
  value: number,
  direction: 1 | -1,
  { min, max, step = 1 }: StepRange
): number {
  if (!Number.isFinite(value)) return min
  const next =
    direction > 0
      ? Math.floor(value / step) * step + step
      : Math.ceil(value / step) * step - step
  return Math.min(max, Math.max(min, next))
}
