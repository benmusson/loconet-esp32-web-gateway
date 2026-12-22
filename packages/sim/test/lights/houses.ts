/* SPDX-License-Identifier: GPL-3.0-or-later */

import {
  type LightsBoard,
  LightsConfig,
  VillageLights,
} from '@loconet-web-gateway/api'
import { Value } from '@sinclair/typebox/value'

import type { LightsHouse, LightsSetup } from '../../src/lights/core/index.ts'

/** The village's board: 224 LEDs and 32 segments. */
export const BOARD: LightsBoard = {
  version: '0.14.0',
  led_count: 224,
  segment_limit: 32,
}

/** The start of WLED 0.14's effect list. */
export const EFFECTS = ['Solid', 'Blink', 'Breathe']

/**
 * A building with seven LEDs and the default look.
 * @param building Its id.
 * @param firstLed Its first LED.
 */
export const house = (building: number, firstLed: number): LightsHouse => ({
  building,
  lights: { ...Value.Create(VillageLights), first_led: firstLed },
})

/**
 * Lights on the board with these houses.
 * @param houses The houses.
 */
export const config = (houses: LightsHouse[]): LightsSetup => ({
  ...settings(),
  houses,
})

/** The default lights settings with the board at wled.local. */
export const settings = (): LightsConfig => ({
  ...Value.Create(LightsConfig),
  wled: { enabled: true, address: 'wled.local' },
})
