/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Json, JsonObject } from '../../types'

function referenceTo(id: string): JsonObject {
  return { $ref: `#/components/schemas/${id}` }
}

/**
 * Copy a schema as plain JSON, replacing every nested named schema with a `$ref` to its
 * OpenAPI component and dropping `$id`s and the C codec's `packed` orders.
 * @param value The schema, or any part of one.
 * @param named The `$id`s that are components.
 * @param root Whether @p value is the component itself, which stays inline.
 * @returns The JSON copy.
 */
export default function referenceSchemas(
  value: unknown,
  named: Set<string>,
  root = false
): Json {
  if (Array.isArray(value))
    return value.map((item) => referenceSchemas(item, named))
  if (value === null || typeof value !== 'object') return value as Json
  const object = value as Record<string, unknown>
  if (!root && typeof object.$id === 'string' && named.has(object.$id)) {
    return referenceTo(object.$id)
  }
  return Object.fromEntries(
    Object.entries(object)
      .filter(([key]) => key !== '$id' && key !== 'packed')
      .map(([key, item]) => [key, referenceSchemas(item, named)])
  )
}
