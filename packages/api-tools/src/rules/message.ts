/* SPDX-License-Identifier: GPL-3.0-or-later */
import { SchemaErrorType } from './errorTypes'
import type { RuleKeywords } from './types'

const literal = (value: RuleKeywords['const']) =>
  typeof value === 'string' ? `'${value}'` : value

const MESSAGES: Record<SchemaErrorType, (rule: RuleKeywords) => string> = {
  [SchemaErrorType.ArrayMaxItems]: (rule) =>
    `Expected array length to be less or equal to ${rule.maxItems}`,
  [SchemaErrorType.ArrayMinItems]: (rule) =>
    `Expected array length to be greater or equal to ${rule.minItems}`,
  [SchemaErrorType.Array]: () => 'Expected array',
  [SchemaErrorType.Boolean]: () => 'Expected boolean',
  [SchemaErrorType.IntegerMaximum]: (rule) =>
    `Expected integer to be less or equal to ${rule.maximum}`,
  [SchemaErrorType.IntegerMinimum]: (rule) =>
    `Expected integer to be greater or equal to ${rule.minimum}`,
  [SchemaErrorType.Integer]: () => 'Expected integer',
  [SchemaErrorType.Literal]: (rule) => `Expected ${literal(rule.const)}`,
  [SchemaErrorType.Null]: () => 'Expected null',
  [SchemaErrorType.NumberMaximum]: (rule) =>
    `Expected number to be less or equal to ${rule.maximum}`,
  [SchemaErrorType.NumberMinimum]: (rule) =>
    `Expected number to be greater or equal to ${rule.minimum}`,
  [SchemaErrorType.Number]: () => 'Expected number',
  [SchemaErrorType.ObjectRequiredProperty]: () => 'Expected required property',
  [SchemaErrorType.Object]: () => 'Expected object',
  [SchemaErrorType.StringMaxLength]: (rule) =>
    `Expected string length less or equal to ${rule.maxLength}`,
  [SchemaErrorType.StringMinLength]: (rule) =>
    `Expected string length greater or equal to ${rule.minLength}`,
  [SchemaErrorType.StringPattern]: (rule) =>
    `Expected string to match '${rule.pattern}'`,
  [SchemaErrorType.String]: () => 'Expected string',
  [SchemaErrorType.Union]: () => 'Expected union value',
}

/**
 * The words TypeBox's default error function uses for an error.
 * @param type The error's type.
 * @param rule The rule it broke.
 */
export default function message(
  type: SchemaErrorType,
  rule: RuleKeywords
): string {
  return MESSAGES[type](rule)
}
