/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsHouse } from '@loconet-web-gateway/api'
import type { SelectOption } from '@loconet-web-gateway/ui'

import type { DrawnHouse } from '../../../village/utils/drawnHouses'
import { houseName } from '../lightsRules'

/** The choice that links a house to no building. */
export const NO_BUILDING = ''

/**
 * The buildings a house can show on: none, then each house the village map draws, marked with the house already
 * on it. The house's own building stays a choice even when the map no longer draws it.
 * @param buildings The houses the map draws.
 * @param houses Every house with lights.
 * @param index The house being edited, counted from 0.
 */
export default function buildingChoices(
  buildings: readonly DrawnHouse[],
  houses: readonly LightsHouse[],
  index: number
): SelectOption[] {
  const own = houses[index]?.building ?? null
  const shown =
    own === null || buildings.some(({ key }) => key === own)
      ? buildings
      : [...buildings, { key: own, label: own }]
  const takenBy = new Map(
    houses.flatMap((house, at) =>
      house.building === null || at === index
        ? []
        : [[house.building, houseName(house, at)] as const]
    )
  )
  return [
    { value: NO_BUILDING, label: 'None' },
    ...shown.map(({ key, label }) => {
      const taken = takenBy.get(key)
      return { value: key, label: taken ? `${label} (${taken})` : label }
    }),
  ]
}
