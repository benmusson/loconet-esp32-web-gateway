import type { TSchema } from '@sinclair/typebox'

import type { ApiDefinition, ApiResponse, ApiRoute } from '../defineApi'

type Json = null | boolean | number | string | Json[] | { [key: string]: Json }
type JsonObject = { [key: string]: Json }

function referenceTo(id: string): JsonObject {
  return { $ref: `#/components/schemas/${id}` }
}

function toJson(value: unknown, named: Set<string>, root: boolean): Json {
  if (Array.isArray(value))
    return value.map((item) => toJson(item, named, false))
  if (value === null || typeof value !== 'object') return value as Json
  const object = value as Record<string, unknown>
  if (!root && typeof object.$id === 'string' && named.has(object.$id)) {
    return referenceTo(object.$id)
  }
  return Object.fromEntries(
    Object.entries(object)
      .filter(([key]) => key !== '$id')
      .map(([key, item]) => [key, toJson(item, named, false)])
  )
}

function content(schema: TSchema, contentType: string, named: Set<string>) {
  return { [contentType]: { schema: toJson(schema, named, false) } }
}

function response(entry: ApiResponse, named: Set<string>): JsonObject {
  if (!entry.schema) return { description: entry.description }
  return {
    description: entry.description,
    content: content(
      entry.schema,
      entry.contentType ?? 'application/json',
      named
    ),
  }
}

function parameters(route: ApiRoute, named: Set<string>): Json[] {
  return Object.entries(route.params ?? {}).map(([name, schema]) => ({
    name,
    in: 'path',
    required: true,
    schema: toJson(schema, named, false),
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
              route.bodyContentType ?? 'application/json',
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
  const named = new Set(api.schemas.map((schema) => schema.$id as string))
  const schemas = Object.fromEntries(
    api.schemas.map((schema) => [
      schema.$id as string,
      toJson(schema, named, true),
    ])
  )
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
    components: { schemas },
  }
}
