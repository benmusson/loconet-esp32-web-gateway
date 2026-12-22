/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  LightsBoard,
  LightsConfig,
  LightsHouse,
} from '@loconet-web-gateway/api'

/** What is wrong with the lights settings, keyed by field path such as `houses.2.first_led`. */
export type LightsErrors = Record<string, string>

/**
 * A house's name as the settings show it, or `House 3` when it has none.
 * @param house The house.
 * @param index Where it is in the list, counted from 0.
 */
export const houseName = (house: LightsHouse, index: number) =>
  house.name.trim() || `House ${index + 1}`

const end = (house: LightsHouse) => house.first_led + house.led_count

function overlapErrors(houses: readonly LightsHouse[]): LightsErrors {
  const errors: LightsErrors = {}
  const order = houses
    .map((house, index) => ({ house, index }))
    .sort((a, b) => a.house.first_led - b.house.first_led)
  let reach: (typeof order)[number] | null = null
  for (const item of order) {
    if (reach && item.house.first_led < end(reach.house)) {
      errors[`houses.${item.index}.first_led`] =
        `Uses LEDs of ${houseName(reach.house, reach.index)}.`
    }
    if (!reach || end(item.house) > end(reach.house)) reach = item
  }
  return errors
}

function boardErrors(
  houses: readonly LightsHouse[],
  board: LightsBoard
): LightsErrors {
  const errors: LightsErrors = {}
  houses.forEach((house, index) => {
    if (end(house) > board.led_count) {
      errors[`houses.${index}.first_led`] =
        `The board has LEDs 0 to ${board.led_count - 1}.`
    }
  })
  if (houses.length > board.segment_limit) {
    errors.houses = `The board takes ${board.segment_limit} houses at most.`
  }
  return errors
}

/**
 * The rules across fields that the gateway also checks: a board address when the board is in use, no LED in two
 * houses, and while the board is known, every house within its LEDs and no more houses than it has segments.
 * @param config The lights settings.
 * @param board The board as the gateway last read it, or null.
 */
export default function lightsRules(
  config: LightsConfig,
  board: LightsBoard | null
): LightsErrors {
  return {
    ...(config.wled.enabled && config.wled.address.trim() === ''
      ? { 'wled.address': 'Enter the board’s name or address.' }
      : {}),
    ...(board ? boardErrors(config.houses, board) : {}),
    ...overlapErrors(config.houses),
  }
}
