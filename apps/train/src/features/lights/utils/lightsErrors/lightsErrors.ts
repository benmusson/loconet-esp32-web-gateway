/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  type LightsBoard,
  LightsConfig,
  type LightsHouse,
} from '@loconet-web-gateway/api'
import { type ValueError, ValueErrorType } from '@sinclair/typebox/errors'
import { Value } from '@sinclair/typebox/value'

import lightsRules, { type LightsErrors } from '../lightsRules'

interface Limits {
  minimum?: number
  maximum?: number
  maxLength?: number
  maxItems?: number
}

function friendly(error: ValueError): string {
  const limits = error.schema as Limits
  switch (error.type) {
    case ValueErrorType.Integer:
    case ValueErrorType.IntegerMinimum:
    case ValueErrorType.IntegerMaximum:
    case ValueErrorType.Number:
      return `Enter a whole number from ${limits.minimum} to ${limits.maximum}.`
    case ValueErrorType.StringMinLength:
      return 'Enter a name.'
    case ValueErrorType.StringMaxLength:
      return `Use ${limits.maxLength} characters or fewer.`
    case ValueErrorType.StringPattern:
      return 'Use letters, digits, dots and dashes, and a colon before a port.'
    case ValueErrorType.ArrayMaxItems:
      return `Use ${limits.maxItems} houses or fewer.`
    default:
      return 'Check this setting.'
  }
}

const trimmedHouse = (house: LightsHouse) => ({
  ...house,
  name: house.name.trim(),
})

function trimmed(config: LightsConfig): LightsConfig {
  return {
    wled: { ...config.wled, address: config.wled.address.trim() },
    houses: config.houses.map(trimmedHouse),
  }
}

/**
 * Everything wrong with the lights settings, keyed by field path such as `houses.2.first_led`, in words to show
 * beside the field. Empty when they can be saved. A field that breaks the API schema reports that; the rules
 * across fields fill in the rest.
 * @param config The lights settings.
 * @param board The board as the gateway last read it, or null.
 */
export default function lightsErrors(
  config: LightsConfig,
  board: LightsBoard | null
): LightsErrors {
  const errors = lightsRules(config, board)
  for (const error of Value.Errors(LightsConfig, trimmed(config))) {
    const path = error.path.split('/').filter(Boolean).join('.')
    errors[path] = friendly(error)
  }
  return errors
}

/**
 * The lights settings as they are saved: names and the address without the spaces round them.
 * @param config The lights settings.
 */
export const lightsToSave = trimmed
