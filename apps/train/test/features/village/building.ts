/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type VillageBuilding, VillageLights } from '@loconet-web-gateway/api'
import { Value } from '@sinclair/typebox/value'

/**
 * A building of the village for tests: a shop on the back row unless told otherwise.
 * @param id Its id.
 * @param overrides Anything else about it.
 */
export function building(
  id: number,
  overrides: Partial<VillageBuilding> = {}
): VillageBuilding {
  return {
    id,
    style: 'shop',
    x: 100 + id * 30,
    y: 79,
    name: '',
    mirror: false,
    lights: null,
    ...overrides,
  }
}

/**
 * A building with seven LEDs from a first LED.
 * @param id Its id.
 * @param firstLed Its first LED.
 * @param overrides Anything else about it.
 */
export function litBuilding(
  id: number,
  firstLed: number,
  overrides: Partial<VillageBuilding> = {}
): VillageBuilding {
  const lights = { ...Value.Create(VillageLights), first_led: firstLed }
  return building(id, { lights, ...overrides })
}
