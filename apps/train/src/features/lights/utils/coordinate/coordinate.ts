/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Range } from '../../../../utils/configLimits'

const HUNDREDTHS = 100
const NUMBER = /^-?\d{1,3}(\.\d*)?$/

/**
 * Degrees as typed, such as `43.16`, in hundredths of a degree, or null when it isn't a number in range.
 * @param text What was typed.
 * @param range The range in hundredths.
 */
export default function coordinate(text: string, range: Range): number | null {
  const trimmed = text.trim()
  if (!NUMBER.test(trimmed)) return null
  const hundredths = Math.round(Number(trimmed) * HUNDREDTHS)
  return hundredths >= range.min && hundredths <= range.max ? hundredths : null
}

/**
 * Hundredths of a degree as degrees to type, such as `-77.61`.
 * @param hundredths The value.
 */
export const coordinateText = (hundredths: number) =>
  (hundredths / HUNDREDTHS).toFixed(2)
