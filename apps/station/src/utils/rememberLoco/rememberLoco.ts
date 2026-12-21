/* SPDX-License-Identifier: GPL-3.0-or-later */
export const RECENT_LOCO_LIMIT = 6

/**
 * The recent loco addresses with one moved or added to the front, at most six.
 * @param recent The recent addresses, most recent first.
 * @param address The address just driven.
 */
export default function rememberLoco(
  recent: readonly number[],
  address: number
): number[] {
  return [address, ...recent.filter((other) => other !== address)].slice(
    0,
    RECENT_LOCO_LIMIT
  )
}
