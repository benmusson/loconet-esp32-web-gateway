/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Rule } from '@loconet-web-gateway/api/rules'

import ruleShape from '../ruleShape'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

/**
 * A value with the spaces taken from round every text the schema describes in it, as it is checked and saved.
 * @param rule The value's schema rule.
 * @param value The value to tidy.
 */
export default function trimStrings<T>(rule: Rule, value: T): T {
  if (typeof value === 'string') return value.trim() as T
  if (!isRecord(value)) return value
  const shape = ruleShape(rule)
  if (Array.isArray(value)) {
    const { items } = shape
    return (items ? value.map((item) => trimStrings(items, item)) : value) as T
  }
  const properties = shape.properties ?? {}
  return Object.fromEntries(
    Object.entries(value).map(([name, part]) => [
      name,
      properties[name] ? trimStrings(properties[name], part) : part,
    ])
  ) as T
}
