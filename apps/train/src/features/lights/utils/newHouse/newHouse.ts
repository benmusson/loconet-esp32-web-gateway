/* SPDX-License-Identifier: GPL-3.0-or-later */
import { LightsHouse } from '@loconet-web-gateway/api'
import { Value } from '@sinclair/typebox/value'

/**
 * A house to add after the others: the schema's LED count and warm candle look, starting at the first LED after
 * every house there is.
 * @param houses The houses so far.
 */
export default function newHouse(houses: readonly LightsHouse[]): LightsHouse {
  const fresh = Value.Create(LightsHouse)
  const first = Math.max(
    0,
    ...houses.map((house) => house.first_led + house.led_count)
  )
  return {
    ...fresh,
    name: `House ${houses.length + 1}`,
    first_led: Math.min(first, LightsHouse.properties.first_led.maximum ?? 0),
  }
}
