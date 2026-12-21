/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  OpenApiDocument,
  OperationObject,
  ParameterObject,
  SchemaObject,
} from '../../../../types/openApi'

export interface Body {
  contentType: string
  schema: SchemaObject | null
}

export interface ResponseEntry {
  status: string
  description: string
  body: Body | null
}

export interface Operation {
  id: string
  method: string
  path: string
  summary: string
  description: string | null
  parameters: ParameterObject[]
  requestBody: Body | null
  responses: ResponseEntry[]
}

export interface TagGroup {
  name: string
  description: string | null
  operations: Operation[]
}

const methods = ['get', 'put', 'post', 'patch', 'delete'] as const

function firstBody(
  content?: Record<string, { schema?: SchemaObject }>
): Body | null {
  const [contentType, media] = Object.entries(content ?? {})[0] ?? []
  return contentType ? { contentType, schema: media?.schema ?? null } : null
}

function toOperation(
  method: string,
  path: string,
  operation: OperationObject
): Operation {
  return {
    id: operation.operationId ?? `${method} ${path}`,
    method,
    path,
    summary: operation.summary ?? '',
    description: operation.description ?? null,
    parameters: operation.parameters ?? [],
    requestBody: firstBody(operation.requestBody?.content),
    responses: Object.entries(operation.responses).map(
      ([status, response]) => ({
        status,
        description: response.description,
        body: firstBody(response.content),
      })
    ),
  }
}

/**
 * Every operation of a document, grouped by tag in the document's tag order. Operations keep the
 * order of the paths; untagged ones go under `other`.
 * @param document The OpenAPI document.
 */
export default function operationsByTag(document: OpenApiDocument): TagGroup[] {
  const groups = new Map<string, TagGroup>(
    (document.tags ?? []).map((tag) => [
      tag.name,
      { name: tag.name, description: tag.description ?? null, operations: [] },
    ])
  )
  for (const [path, item] of Object.entries(document.paths)) {
    for (const method of methods) {
      const operation = item[method]
      if (!operation) continue
      const tag = operation.tags?.[0] ?? 'other'
      if (!groups.has(tag))
        groups.set(tag, { name: tag, description: null, operations: [] })
      groups.get(tag)?.operations.push(toOperation(method, path, operation))
    }
  }
  return [...groups.values()].filter((group) => group.operations.length > 0)
}
