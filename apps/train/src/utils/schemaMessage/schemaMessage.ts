/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  type SchemaError,
  SchemaErrorType,
} from '@loconet-web-gateway/api/rules'

/** The words a field uses in place of the usual ones, such as what its list holds. */
export interface SchemaWords {
  items?: string
  fewest?: string
  empty?: string
  pattern?: string
}

interface Limits {
  minimum?: number
  maximum?: number
  maxLength?: number
  maxItems?: number
}

const CHECK = 'Check this setting.'

/**
 * What a value that breaks the API schema needs, in words to show beside its field.
 * @param error The schema's complaint.
 * @param words The field's own words: what its list holds, what an empty text or list or one in the wrong form needs.
 */
export default function schemaMessage(
  error: SchemaError,
  words: SchemaWords = {}
): string {
  const limits: Limits = error.schema
  switch (error.type) {
    case SchemaErrorType.Integer:
    case SchemaErrorType.IntegerMinimum:
    case SchemaErrorType.IntegerMaximum:
    case SchemaErrorType.Number:
      return `Enter a whole number from ${limits.minimum} to ${limits.maximum}.`
    case SchemaErrorType.StringMinLength:
      return words.empty ?? 'Enter a name.'
    case SchemaErrorType.StringPattern:
      return words.pattern ?? CHECK
    case SchemaErrorType.StringMaxLength:
      return `Use ${limits.maxLength} characters or fewer.`
    case SchemaErrorType.ArrayMinItems:
      return words.fewest ?? CHECK
    case SchemaErrorType.ArrayMaxItems:
      return `Use ${limits.maxItems} ${words.items ?? 'items'} or fewer.`
    default:
      return CHECK
  }
}

/**
 * A schema complaint's field path in the app's form, such as `buildings.2.lights.first_led`.
 * @param error The schema's complaint.
 */
export const schemaPath = (error: SchemaError) =>
  error.path.split('/').filter(Boolean).join('.')
