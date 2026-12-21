/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TSchema } from '@sinclair/typebox'

import type { Json, JsonObject } from '../../types'

export interface ComposedDefault {
  /** The default, or for an object the defaults its properties have. */
  value?: Json
  /** Whether every required part has a default, so a missing value can take it. */
  complete: boolean
}

function objectDefault(schema: JsonObject): ComposedDefault {
  const properties = (schema.properties ?? {}) as JsonObject
  const required = new Set((schema.required ?? []) as string[])
  const value: JsonObject = {}
  let complete = true
  for (const [name, property] of Object.entries(properties)) {
    const part = composedDefault(property as JsonObject)
    if (part.value !== undefined) value[name] = part.value
    if (required.has(name) && !part.complete) complete = false
  }
  return {
    value: Object.keys(value).length > 0 ? value : undefined,
    complete,
  }
}

/**
 * The default of a schema: its own `default`, or for an object one built from its properties' defaults.
 * @param schema Any schema.
 * @returns The default and whether it is complete.
 */
export default function composedDefault(
  schema: TSchema | JsonObject
): ComposedDefault {
  if (schema.default !== undefined) {
    return { value: schema.default, complete: true }
  }
  if (schema.type === 'object' && schema.properties) {
    return objectDefault(schema as JsonObject)
  }
  return { complete: false }
}
