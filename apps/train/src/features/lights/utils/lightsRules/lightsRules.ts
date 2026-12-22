/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsBoard, LightsConfig } from '@loconet-web-gateway/api'

/** What is wrong with settings, keyed by field path such as `wled.address`. */
export type LightsErrors = Record<string, string>

/**
 * The rule the gateway also checks for the board on its own: an address while the board is in use. The houses' LEDs
 * are checked with the village layout.
 * @param config The lights settings.
 * @param _board The board as the gateway last read it, or null.
 */
export default function lightsRules(
  config: LightsConfig,
  _board: LightsBoard | null
): LightsErrors {
  return config.wled.enabled && config.wled.address.trim() === ''
    ? { 'wled.address': 'Enter the Light Controller’s name or address.' }
    : {}
}
