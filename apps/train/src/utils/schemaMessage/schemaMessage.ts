/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  type SchemaError,
  SchemaErrorType,
} from '@loconet-web-gateway/api/rules'

interface Limits {
  minimum?: number
  maximum?: number
  maxLength?: number
  maxItems?: number
}

/**
 * What a value that breaks the API schema needs, in words to show beside its field.
 * @param error The schema's complaint.
 * @param items What a list holds, such as `buildings`, for a list that is too long.
 */
export default function schemaMessage(
  error: SchemaError,
  items: string
): string {
  const limits: Limits = error.schema
  switch (error.type) {
    case SchemaErrorType.Integer:
    case SchemaErrorType.IntegerMinimum:
    case SchemaErrorType.IntegerMaximum:
    case SchemaErrorType.Number:
      return `Enter a whole number from ${limits.minimum} to ${limits.maximum}.`
    case SchemaErrorType.StringMinLength:
      return 'Enter a name.'
    case SchemaErrorType.StringMaxLength:
      return `Use ${limits.maxLength} characters or fewer.`
    case SchemaErrorType.StringPattern:
      return 'Use letters, digits, dots and dashes, and a colon before a port.'
    case SchemaErrorType.ArrayMaxItems:
      return `Use ${limits.maxItems} ${items} or fewer.`
    default:
      return 'Check this setting.'
  }
}

/**
 * A schema complaint's field path in the app's form, such as `buildings.2.lights.first_led`.
 * @param error The schema's complaint.
 */
export const schemaPath = (error: SchemaError) =>
  error.path.split('/').filter(Boolean).join('.')
