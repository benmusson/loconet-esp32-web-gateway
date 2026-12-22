/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding } from '@loconet-web-gateway/api'

import type { VillageLights } from '../../../lights/hooks/useVillageLights'
import type { MapLitHouse } from '../../components/MapHouseLights'
import buildingBox from '../buildingBox'

/** The buildings on the map that show real lights, by id and with where each stands. */
export interface LitHouses {
  byBuilding: ReadonlyMap<number, boolean>
  houses: MapLitHouse[]
}

/**
 * Which buildings on the map show real lights, and whether each is lit: its own switch and the village's are both
 * on. While the lights board is not in use, none do.
 * @param lights The village's lights.
 * @param buildings What the map draws.
 */
export default function litHouses(
  lights: Pick<VillageLights, 'enabled' | 'on' | 'houses'>,
  buildings: readonly VillageBuilding[]
): LitHouses {
  if (!lights.enabled) return { byBuilding: new Map(), houses: [] }
  const drawn = new Map(buildings.map((building) => [building.id, building]))
  const houses = lights.houses.flatMap(({ building, name, on }) => {
    const shown = drawn.get(building)
    if (!shown) return []
    return [{ building, name, lit: lights.on && on, box: buildingBox(shown) }]
  })
  return {
    byBuilding: new Map(houses.map(({ building, lit }) => [building, lit])),
    houses,
  }
}
