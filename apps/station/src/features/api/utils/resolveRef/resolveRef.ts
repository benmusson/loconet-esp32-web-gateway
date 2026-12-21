/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { OpenApiDocument, SchemaObject } from '../../../../types/openApi'
import unescapePointer from '../unescapePointer'

/**
 * The schema a local `$ref` such as `#/components/schemas/Slot` points to.
 * @param document The OpenAPI document.
 * @param ref The reference.
 * @returns The schema, or undefined when the reference is not local or leads nowhere.
 */
export default function resolveRef(
  document: OpenApiDocument,
  ref: string
): SchemaObject | undefined {
  if (!ref.startsWith('#/')) return undefined
  let node: unknown = document
  for (const segment of ref.slice(2).split('/').map(unescapePointer)) {
    if (node === null || typeof node !== 'object') return undefined
    node = (node as Record<string, unknown>)[segment]
  }
  return node !== null && typeof node === 'object'
    ? (node as SchemaObject)
    : undefined
}
