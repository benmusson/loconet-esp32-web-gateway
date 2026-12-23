/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'

/**
 * What a place is called: its name, or `Place 3` while it has none.
 * @param zone The place, if there is one.
 * @param number Its number round the loop, from 1.
 */
export default function placeName(
  zone: Pick<TrainZone, 'name'> | undefined,
  number: number
): string {
  return zone?.name.trim() || `Place ${number}`
}
