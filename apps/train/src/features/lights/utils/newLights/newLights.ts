/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding, VillageLights } from '@loconet-web-gateway/api'
import { defaults, rules } from '@loconet-web-gateway/api/rules'

/**
 * Lights for a building that has none yet: the schema's LED count and warm candle look, starting at the first LED
 * after every building's lights.
 * @param buildings The village's buildings.
 */
export default function newLights(
  buildings: readonly VillageBuilding[]
): VillageLights {
  const first = Math.max(
    0,
    ...buildings.flatMap(({ lights }) =>
      lights ? [lights.first_led + lights.led_count] : []
    )
  )
  return {
    ...structuredClone(defaults.VillageLights),
    first_led: Math.min(
      first,
      rules.VillageLights.properties.first_led.maximum ?? 0
    ),
  }
}
