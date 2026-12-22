/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsStatus } from '@loconet-web-gateway/api'

import type { HouseChange } from '../switchMutations'

/**
 * Whether each house's switch shows as on: its latest change still on its way to the gateway, or what the gateway
 * reports once none is. A house the gateway hasn't reported yet shows on, as the gateway starts them.
 * @param count How many houses there are.
 * @param reported The houses as the gateway reports them.
 * @param pending Changes on their way, oldest first.
 */
export default function shownHouses(
  count: number,
  reported: LightsStatus['houses'],
  pending: readonly HouseChange[]
): boolean[] {
  return Array.from({ length: count }, (_, index) => {
    const changes = pending.filter((change) => change.house === index + 1)
    return changes.at(-1)?.on ?? reported[index]?.on ?? true
  })
}
