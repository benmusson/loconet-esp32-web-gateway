/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Rule, SchemaError } from './types'

/**
 * Everything wrong with @p value under @p rule, in the order TypeBox's Value.Errors gives it.
 * @param rule The rule.
 * @param value The value.
 */
export default function schemaErrors(
  rule: Rule,
  value: unknown
): SchemaError[] {
  const out: SchemaError[] = []
  rule.errors(value, '', out)
  return out
}
