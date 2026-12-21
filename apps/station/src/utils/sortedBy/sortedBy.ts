/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * The values of a keyed collection, sorted by a number.
 * @param items The collection.
 * @param key The number to sort by.
 */
export default function sortedBy<T>(
  items: Record<number, T>,
  key: (item: T) => number
): T[] {
  return Object.values(items).sort((a, b) => key(a) - key(b))
}
