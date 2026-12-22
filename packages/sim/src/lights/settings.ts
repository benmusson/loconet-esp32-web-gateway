/* SPDX-License-Identifier: GPL-3.0-or-later */

import { LightsConfig, LightsHouse } from '@loconet-web-gateway/api'
import { Value } from '@sinclair/typebox/value'

import type { Flags } from '../train/settings.ts'

/** The saved lights settings, as `GET /api/lights/settings` returns them. */
export interface LightsStore {
  saved: boolean
  config: LightsConfig
}

const HOUSE_LEDS = 7

const EXAMPLES: [name: string, firstLed: number, building: string][] = [
  ['Bakery', 0, 'back-3'],
  ['Toy Shop', 8, 'back-6'],
  ['Crowntree Inn', 29, 'back-12'],
  ['Holly House', 113, 'middle-2'],
  ['Post Office', 161, 'middle-5'],
  ['Tailor', 189, 'right-middle-3'],
]

const freshConfig = (): LightsConfig => Value.Create(LightsConfig)

const exampleHouse = ([
  name,
  firstLed,
  building,
]: (typeof EXAMPLES)[number]): LightsHouse => ({
  ...Value.Create(LightsHouse),
  name,
  first_led: firstLed,
  led_count: HOUSE_LEDS,
  building,
})

/**
 * The village's lights as the simulator comes set up: the stand-in board and six houses of
 * seven LEDs, each shown by a building on the map.
 * @param address The stand-in board's address.
 */
export function villageLights(address: string): LightsConfig {
  return {
    wled: { enabled: true, address },
    houses: EXAMPLES.map(exampleHouse),
  }
}

/**
 * The lights settings the simulator starts with: the schema's defaults with `--fresh`, the
 * village's otherwise.
 * @param flags The simulator's flags.
 * @param address The stand-in board's address.
 */
export const createLightsStore = (
  flags: Flags,
  address: string
): LightsStore =>
  flags('fresh')
    ? { saved: false, config: freshConfig() }
    : { saved: true, config: villageLights(address) }
