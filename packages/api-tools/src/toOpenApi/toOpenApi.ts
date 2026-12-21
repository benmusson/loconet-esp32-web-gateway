/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TSchema } from '@sinclair/typebox'

import type {
  ApiDefinition,
  ApiResponse,
  ApiRoute,
  Json,
  JsonObject,
} from '../types'
import componentSchemas, { componentNames } from '../utils/componentSchemas'
import { jsonContentType } from '../utils/jsonContent'
import referenceSchemas from '../utils/referenceSchemas'

function content(schema: TSchema, contentType: string, named: Set<string>) {
  return { [contentType]: { schema: referenceSchemas(schema, named) } }
}

function response(entry: ApiResponse, named: Set<string>): JsonObject {
  if (!entry.schema) return { description: entry.description }
  return {
    description: entry.description,
    content: content(entry.schema, entry.contentType ?? jsonContentType, named),
  }
}

function parameters(route: ApiRoute, named: Set<string>): Json[] {
  return Object.entries(route.params ?? {}).map(([name, schema]) => ({
    name,
    in: 'path',
    required: true,
    schema: referenceSchemas(schema, named),
  }))
}

function operation(route: ApiRoute, named: Set<string>): JsonObject {
  const responses = Object.fromEntries(
    Object.entries(route.responses).map(([status, entry]) => [
      status,
      response(entry, named),
    ])
  )
  return {
    tags: [route.tag],
    summary: route.summary,
    ...(route.description ? { description: route.description } : {}),
    operationId: route.operationId,
    ...(route.params ? { parameters: parameters(route, named) } : {}),
    ...(route.body
      ? {
          requestBody: {
            required: true,
            content: content(
              route.body,
              route.bodyContentType ?? jsonContentType,
              named
            ),
          },
        }
      : {}),
    responses,
  }
}

function paths(api: ApiDefinition, named: Set<string>): JsonObject {
  const result: Record<string, JsonObject> = {}
  for (const route of api.routes) {
    result[route.path] = {
      ...(result[route.path] ?? {}),
      [route.method]: operation(route, named),
    }
  }
  return result
}

/**
 * Build the OpenAPI 3.1 document for an API definition. Named schemas become components and are
 * referenced with `$ref` wherever they appear.
 * @param api The API definition.
 * @returns The OpenAPI document, ready for `JSON.stringify`.
 */
export default function toOpenApi(api: ApiDefinition): JsonObject {
  const named = componentNames(api)
  return {
    openapi: '3.1.0',
    info: {
      title: api.title,
      version: api.version,
      summary: api.summary,
      description: api.description,
      license: { name: api.license, identifier: api.license },
    },
    tags: api.tags.map((tag) => ({ ...tag })),
    paths: paths(api, named),
    components: { schemas: componentSchemas(api) },
  }
}
