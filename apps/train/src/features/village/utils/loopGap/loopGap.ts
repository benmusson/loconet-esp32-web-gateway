/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Direction } from '@loconet-web-gateway/api'

/**
 * How far ahead of `from` the point `to` lies on the loop, in the way the train is heading: the
 * shorter way round, so between -0.5 and 0.5, negative when `to` is behind.
 * @param from A position, as a fraction of the loop.
 * @param to Another position, as a fraction of the loop.
 * @param direction Forward follows the loop's order, reverse the other way.
 */
export default function loopGap(
  from: number,
  to: number,
  direction: Direction = 'forward'
): number {
  const ahead = direction === 'reverse' ? from - to : to - from
  const wrapped = (((ahead % 1) + 1.5) % 1) - 0.5
  return wrapped === -0.5 ? 0.5 : wrapped
}
