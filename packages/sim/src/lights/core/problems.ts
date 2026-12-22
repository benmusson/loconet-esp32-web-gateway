/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { LightsBoard, LightsConfig } from '@loconet-web-gateway/api'

function housesOverlap({ houses }: LightsConfig): boolean {
  const sorted = [...houses].sort((a, b) => a.first_led - b.first_led)
  return sorted.some(
    (house, index) =>
      index > 0 &&
      sorted[index - 1].first_led + sorted[index - 1].led_count >
        house.first_led
  )
}

const pastLastLed = (config: LightsConfig, board: LightsBoard) =>
  config.houses.some(
    (house) => house.first_led + house.led_count > board.led_count
  )

/**
 * What stops a lights configuration being used, in the words the gateway answers with, or null.
 * @param config The configuration.
 * @param board The board's facts once connected, to check against.
 */
export function lightsConfigProblem(
  config: LightsConfig,
  board: LightsBoard | null
): string | null {
  if (config.wled.enabled && config.wled.address === '') {
    return 'Enter the board’s address'
  }
  if (housesOverlap(config)) return 'Two houses share LEDs'
  if (board && pastLastLed(config, board)) {
    return "A house goes past the board's last LED"
  }
  if (board && config.houses.length > board.segment_limit) {
    return 'More houses than the board has segments'
  }
  return null
}
