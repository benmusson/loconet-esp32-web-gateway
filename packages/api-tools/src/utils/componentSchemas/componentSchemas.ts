/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ApiDefinition, JsonObject } from '../../types'
import referenceSchemas from '../referenceSchemas'

/**
 * The `$id`s of the API's named schemas, each an OpenAPI component.
 * @param api The API definition.
 * @returns The names.
 */
export function componentNames(api: ApiDefinition): Set<string> {
  return new Set(api.schemas.map((schema) => schema.$id as string))
}

/**
 * The API's named schemas as OpenAPI components, referring to each other with `$ref`.
 * @param api The API definition.
 * @returns The `components.schemas` object, keyed by `$id`.
 */
export default function componentSchemas(api: ApiDefinition): JsonObject {
  const named = componentNames(api)
  return Object.fromEntries(
    api.schemas.map((schema) => [
      schema.$id as string,
      referenceSchemas(schema, named, true),
    ])
  )
}
