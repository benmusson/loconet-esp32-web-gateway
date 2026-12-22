/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsStatus } from '@loconet-web-gateway/api'

import type { HouseChange } from '../switchMutations'

/**
 * Whether each building's light switch shows as on: its latest change still on its way to the gateway, or what the
 * gateway reports once none is. A building the gateway hasn't reported yet shows on, as the gateway starts them.
 * @param buildings The ids of the buildings with lights.
 * @param reported The houses as the gateway reports them.
 * @param pending Changes on their way, oldest first.
 */
export default function shownHouses(
  buildings: readonly number[],
  reported: LightsStatus['houses'],
  pending: readonly HouseChange[]
): boolean[] {
  return buildings.map((building) => {
    const changes = pending.filter((change) => change.building === building)
    const report = reported.find((house) => house.building === building)
    return changes.at(-1)?.on ?? report?.on ?? true
  })
}
