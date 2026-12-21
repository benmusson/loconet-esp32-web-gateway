/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * A copy of a list with one item swapped for another.
 * @param list The list.
 * @param index Where the new item goes.
 * @param item The new item.
 */
export default function replaceAt<T>(
  list: readonly T[],
  index: number,
  item: T
): T[] {
  return list.map((current, at) => (at === index ? item : current))
}
