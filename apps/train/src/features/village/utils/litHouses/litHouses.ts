/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageLights } from '../../../lights/hooks/useVillageLights'
import type { MapLitHouse } from '../../components/MapHouseLights'
import type { PlacedSprite } from '../villageSprites'

/** The houses on the map that show real lights, by building key and with where each stands. */
export interface LitHouses {
  byBuilding: ReadonlyMap<string, boolean>
  houses: MapLitHouse[]
}

/**
 * Which drawn houses show a real house's lights, and whether each is lit: its own switch and the village's are both
 * on. Houses linked to a building the map doesn't draw, and every house while the lights board is not in use,
 * are left out.
 * @param lights The village's lights.
 * @param sprites What the map draws.
 */
export default function litHouses(
  lights: Pick<VillageLights, 'enabled' | 'on' | 'houses'>,
  sprites: readonly PlacedSprite[]
): LitHouses {
  if (!lights.enabled) return { byBuilding: new Map(), houses: [] }
  const drawn = new Map(
    sprites.flatMap((sprite) =>
      sprite.building === null ? [] : [[sprite.building, sprite.box] as const]
    )
  )
  const houses = lights.houses.flatMap(({ number, name, building, on }) => {
    const box = building === null ? undefined : drawn.get(building)
    if (building === null || !box) return []
    return [{ number, name, lit: lights.on && on, box, building }]
  })
  return {
    byBuilding: new Map(houses.map(({ building, lit }) => [building, lit])),
    houses: houses.map(({ building: _building, ...house }) => house),
  }
}
