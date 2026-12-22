/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type ValueError, ValueErrorType } from '@sinclair/typebox/errors'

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
  error: ValueError,
  items: string
): string {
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
      return `Use ${limits.maxItems} ${items} or fewer.`
    default:
      return 'Check this setting.'
  }
}

/**
 * A schema complaint's field path in the app's form, such as `buildings.2.lights.first_led`.
 * @param error The schema's complaint.
 */
export const schemaPath = (error: ValueError) =>
  error.path.split('/').filter(Boolean).join('.')
