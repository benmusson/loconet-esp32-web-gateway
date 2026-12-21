/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * Track spots in travel order, turned round so the lowest spot number comes first. Many layouts
 * number their zones in the order the train passes them, so this gives the same numbering
 * wherever the train happened to start.
 * @param addresses The spots' numbers in the order the train reached them.
 */
export default function startAtLowest(addresses: readonly number[]): number[] {
  if (addresses.length === 0) return []
  const start = addresses.indexOf(Math.min(...addresses))
  return [...addresses.slice(start), ...addresses.slice(0, start)]
}
