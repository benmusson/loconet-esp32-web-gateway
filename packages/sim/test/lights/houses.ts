/* SPDX-License-Identifier: GPL-3.0-or-later */

import {
  type LightsBoard,
  type LightsConfig,
  LightsHouse,
} from '@loconet-web-gateway/api'
import { Value } from '@sinclair/typebox/value'

/** The village's board: 224 LEDs and 32 segments. */
export const BOARD: LightsBoard = {
  version: '0.14.0',
  led_count: 224,
  segment_limit: 32,
}

/** The start of WLED 0.14's effect list. */
export const EFFECTS = ['Solid', 'Blink', 'Breathe']

/**
 * A house of seven LEDs with the default look.
 * @param name Its name.
 * @param firstLed Its first LED.
 */
export const house = (name: string, firstLed: number): LightsHouse => ({
  ...Value.Create(LightsHouse),
  name,
  first_led: firstLed,
})

/**
 * Lights on the board with these houses.
 * @param houses The houses.
 */
export const config = (houses: LightsHouse[]): LightsConfig => ({
  wled: { enabled: true, address: 'wled.local' },
  houses,
})
