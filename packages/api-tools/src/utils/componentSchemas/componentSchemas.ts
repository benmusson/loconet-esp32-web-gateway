import type { ApiDefinition, JsonObject } from '../../types'
import referenceSchemas from '../referenceSchemas'

/**
 * The API's named schemas as OpenAPI components, referring to each other with `$ref`.
 * @param api The API definition.
 * @returns The `components.schemas` object, keyed by `$id`.
 */
export default function componentSchemas(api: ApiDefinition): JsonObject {
  const named = new Set(api.schemas.map((schema) => schema.$id as string))
  return Object.fromEntries(
    api.schemas.map((schema) => [
      schema.$id as string,
      referenceSchemas(schema, named, true),
    ])
  )
}
