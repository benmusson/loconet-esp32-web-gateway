/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsBoard, LightsConfig } from '@loconet-web-gateway/api'
import { rules, schemaErrors } from '@loconet-web-gateway/api/rules'

import schemaMessage, { schemaPath } from '../../../../utils/schemaMessage'
import lightsRules, { type LightsErrors } from '../lightsRules'

function trimmed(config: LightsConfig): LightsConfig {
  return {
    ...config,
    wled: { ...config.wled, address: config.wled.address.trim() },
  }
}

/**
 * Everything wrong with the lights board's settings, keyed by field path such as `wled.address`, in words to show
 * beside the field. Empty when they can be saved.
 * @param config The lights settings.
 * @param board The board as the gateway last read it, or null.
 */
export default function lightsErrors(
  config: LightsConfig,
  board: LightsBoard | null
): LightsErrors {
  const errors = lightsRules(config, board)
  for (const error of schemaErrors(rules.LightsConfig, trimmed(config))) {
    errors[schemaPath(error)] = schemaMessage(error, 'items')
  }
  return errors
}

/**
 * The lights settings as they are saved: the address without the spaces round it.
 * @param config The lights settings.
 */
export const lightsToSave = trimmed
