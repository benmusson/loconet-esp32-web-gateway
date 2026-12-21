/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Direction } from '@loconet-web-gateway/api'

/**
 * How many zones the train moves through from one zone to another in its direction, counting
 * the one it arrives in. Zero when they are the same zone.
 * @param from The zone it leaves, counted from 1.
 * @param to The zone it arrives in, counted from 1.
 * @param direction Forward passes the zones in order, reverse the other way.
 * @param zoneCount How many zones the loop has.
 */
export default function routeLength(
  from: number,
  to: number,
  direction: Direction,
  zoneCount: number
): number {
  const ahead = (to - from) * (direction === 'forward' ? 1 : -1)
  return ((ahead % zoneCount) + zoneCount) % zoneCount
}
