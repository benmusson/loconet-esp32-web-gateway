/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { SchemaObject } from '../../../../types/openApi'

/**
 * The limits a schema puts on its values, in words, such as `0 to 126` or `1 to 32 characters`.
 * @param schema The schema.
 */
export default function constraintsText(schema: SchemaObject): string[] {
  return [
    range(schema.minimum, schema.maximum),
    range(schema.minLength, schema.maxLength, 'characters'),
    range(schema.minItems, schema.maxItems, 'items'),
    schema.format ? `format ${schema.format}` : null,
    schema.pattern ? `pattern ${schema.pattern}` : null,
    schema.default !== undefined
      ? `default ${JSON.stringify(schema.default)}`
      : null,
  ].filter((text): text is string => text !== null)
}

function range(low?: number, high?: number, unit = ''): string | null {
  const suffix = unit ? ` ${unit}` : ''
  if (low !== undefined && high !== undefined) {
    return low === high ? `${low}${suffix}` : `${low} to ${high}${suffix}`
  }
  if (low !== undefined) return `at least ${low}${suffix}`
  if (high !== undefined) return `at most ${high}${suffix}`
  return null
}
