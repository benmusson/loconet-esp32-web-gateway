/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import {
  schemaErrors as ruleErrors,
  rules,
  type SchemaError,
  SchemaErrorType,
} from '@loconet-web-gateway/api/rules'

/** What is wrong with a configuration, keyed by field path such as `zones.2.sensor`. */
export type ConfigErrors = Record<string, string>

interface Limits {
  pattern?: string
  minimum?: number
  maximum?: number
  maxLength?: number
  maxItems?: number
}

const ITEMS: Record<string, string> = {
  zones: 'places',
  'train.functions': 'buttons',
}

function fieldPath(error: SchemaError): string {
  return error.path.split('/').filter(Boolean).join('.')
}

function friendly(error: SchemaError, path: string): string {
  const limits: Limits = error.schema
  if (limits.pattern) return 'Pick a time.'
  switch (error.type) {
    case SchemaErrorType.Integer:
    case SchemaErrorType.IntegerMinimum:
    case SchemaErrorType.IntegerMaximum:
    case SchemaErrorType.Number:
      return `Enter a whole number from ${limits.minimum} to ${limits.maximum}.`
    case SchemaErrorType.StringMinLength:
      return path === 'schedule.time_zone'
        ? 'Pick a time zone.'
        : 'Enter a name.'
    case SchemaErrorType.StringMaxLength:
      return `Use ${limits.maxLength} characters or fewer.`
    case SchemaErrorType.ArrayMinItems:
      return 'Add at least one place.'
    case SchemaErrorType.ArrayMaxItems:
      return `Use ${limits.maxItems} ${ITEMS[path] ?? 'items'} or fewer.`
    default:
      return 'Check this setting.'
  }
}

function trimmed(config: TrainConfig): TrainConfig {
  return {
    ...config,
    zones: config.zones.map((zone) => ({ ...zone, name: zone.name.trim() })),
    train: {
      ...config.train,
      functions: config.train.functions.map((button) => ({
        ...button,
        label: button.label.trim(),
      })),
    },
    schedule: {
      ...config.schedule,
      time_zone: config.schedule.time_zone.trim(),
    },
  }
}

/**
 * Every field of a train configuration that breaks the API schema, in words to show beside the
 * field: the first problem with each field, after names and the time zone lose the spaces round
 * them.
 * @param config The configuration to check.
 */
export default function schemaErrors(config: TrainConfig): ConfigErrors {
  const errors: ConfigErrors = {}
  for (const error of ruleErrors(rules.TrainConfig, trimmed(config))) {
    const path = fieldPath(error)
    errors[path] ??= friendly(error, path)
  }
  return errors
}
