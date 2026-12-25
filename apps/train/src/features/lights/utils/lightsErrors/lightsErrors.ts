/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsBoard, LightsConfig } from '@loconet-web-gateway/api'
import { rules } from '@loconet-web-gateway/api/rules'

import formErrors, { type FormErrors } from '../../../../utils/formErrors'
import trimStrings from '../../../../utils/trimStrings'
import lightsRules from '../lightsRules'

const WORDS = {
  'wled.address': {
    pattern: 'Use letters, digits, dots and dashes, and a colon before a port.',
  },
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
): FormErrors {
  return formErrors({
    rule: rules.LightsConfig,
    value: config,
    extra: lightsRules(config, board),
    words: WORDS,
  })
}

/**
 * The lights settings as they are saved: their texts without the spaces round them.
 * @param config The lights settings.
 */
export const lightsToSave = (config: LightsConfig) =>
  trimStrings(rules.LightsConfig, config)
