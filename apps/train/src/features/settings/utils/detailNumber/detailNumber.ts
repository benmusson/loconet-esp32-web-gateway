/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * The number of the place or button a settings path names, such as 2 in `/settings/places/2`,
 * or null when it is not a whole number from 1 to `count`.
 * @param param The number from the path.
 * @param count How many there are.
 */
export default function detailNumber(
  param: string | undefined,
  count: number
): number | null {
  const number = Number(param)
  return Number.isInteger(number) && number >= 1 && number <= count
    ? number
    : null
}
