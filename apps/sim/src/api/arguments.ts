/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { IncomingMessage } from 'node:http'
import { type ApiRoute, pathParameters } from '@esp32-web/api-tools'
import type { TSchema } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'

/** Reads a request's arguments for its handler, or says what is wrong with them. */
export type ArgumentReader = (
  values: string[],
  request: IncomingMessage
) => Promise<unknown[] | string>

function closeRecords<Node>(node: Node): Node {
  if (Array.isArray(node)) return node.map(closeRecords) as Node
  if (typeof node !== 'object' || node === null) return node
  const closed: Record<string, unknown> = { ...(node as object) }
  for (const [key, child] of Object.entries(node)) {
    closed[key] = closeRecords(child)
  }
  if ('patternProperties' in node && !('additionalProperties' in node)) {
    closed.additionalProperties = false
  }
  return closed as Node
}

const readText = (request: IncomingMessage) =>
  new Promise<string>((resolve) => {
    let text = ''
    request.on('data', (chunk) => {
      text += chunk
    })
    request.on('end', () => resolve(text))
  })

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

function schemaError(name: string, schema: TSchema, value: unknown) {
  const error = Value.Errors(schema, value).First()
  return error ? `${name}${error.path}: ${error.message}` : null
}

/**
 * How to read a route's arguments: its path parameters in path order, then its body, each checked
 * against the API as the firmware's decoders check them, refusing keys a record does not name. A
 * raw upload is passed on as it is.
 * @param route The route.
 */
export function argumentReader(route: ApiRoute): ArgumentReader {
  const params = pathParameters(route.path).map((name) => ({
    name,
    schema: route.params?.[name] as TSchema,
  }))
  const raw = route.bodyContentType !== undefined
  const body = raw || !route.body ? null : closeRecords(route.body)
  return async (values, request) => {
    const args = params.map(({ name, schema }, index) => {
      const value = Value.Convert(schema, values[index])
      return { name, schema, value }
    })
    const text = route.body ? await readText(request) : ''
    if (body) args.push({ name: 'body', schema: body, value: parseJson(text) })
    for (const { name, schema, value } of args) {
      const error = schemaError(name, schema, value)
      if (error) return error
    }
    return [...args.map(({ value }) => value), ...(raw ? [text] : [])]
  }
}
