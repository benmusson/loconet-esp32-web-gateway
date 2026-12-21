/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Direction } from '@loconet-web-gateway/api'

/**
 * The other way: reverse for forward and forward for reverse.
 * @param direction The direction now.
 */
export default function oppositeDirection(direction: Direction): Direction {
  return direction === 'forward' ? 'reverse' : 'forward'
}
