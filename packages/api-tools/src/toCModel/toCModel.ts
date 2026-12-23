/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  ApiDefinition,
  ApiResponse,
  ApiRoute,
  CApi,
  CEnum,
  CErrors,
  CField,
  CParam,
  CReply,
  CRoute,
  CStruct,
} from '../types'
import checkDecodable from '../utils/checkDecodable'
import { pascalCase } from '../utils/cNames'
import { handlerName } from '../utils/cSymbols'
import cTypeBuilder, { type CTypeBuilder } from '../utils/cTypeBuilder'
import integerType from '../utils/integerType'
import { isJsonContent } from '../utils/jsonContent'
import markUsage from '../utils/markUsage'
import maxJsonLength from '../utils/maxJsonLength'
import orderTypes from '../utils/orderTypes'
import pathParameters from '../utils/pathParameters'
import routeName from '../utils/routeName'
import { isLiteralUnion, node, type SchemaNode } from '../utils/schemaNodes'
import statusText from '../utils/statusText'

const minimumBodyLimit = 256

type ParsedRoute = Omit<CRoute, 'bodyLimit'>

function responses(
  route: ApiRoute
): { status: number; response: ApiResponse }[] {
  return Object.entries(route.responses).map(([status, response]) => ({
    status: Number(status),
    response,
  }))
}

function param(route: ApiRoute, name: string): CParam {
  const schema = node(route.params?.[name])
  const { minimum, maximum } = schema
  if (
    schema.type !== 'integer' ||
    typeof minimum !== 'number' ||
    typeof maximum !== 'number'
  ) {
    throw new Error(
      `${routeName(route)}: path parameter {${name}} must be an integer with a minimum and maximum`
    )
  }
  return { name, type: integerType(minimum, maximum), minimum, maximum }
}

function bodyStruct(
  builder: CTypeBuilder,
  route: ApiRoute
): CStruct | undefined {
  if (!route.body || !isJsonContent(route.bodyContentType)) return undefined
  const value = builder.value(
    node(route.body),
    `${pascalCase(route.operationId)}Body`,
    routeName(route)
  )
  if (value.kind !== 'object') {
    throw new Error(`${routeName(route)}: a JSON body must be an object`)
  }
  markUsage(value.struct, 'decode')
  return value.struct
}

function replyBody(
  builder: CTypeBuilder,
  route: ApiRoute,
  schema: SchemaNode,
  hint: string
): CReply['body'] {
  const path = `${routeName(route)} response`
  if (schema.type === 'array') {
    return builder.list(node(schema.items), pascalCase(route.operationId), path)
  }
  if (Array.isArray(schema.anyOf)) return builder.union(schema, hint, path)
  const value = builder.value(schema, hint, path)
  if (value.kind !== 'object') {
    throw new Error(
      `${path}: a JSON response must be an object, array or union`
    )
  }
  return value.struct
}

function replies(builder: CTypeBuilder, route: ApiRoute): CReply[] {
  const success = responses(route).filter(({ status }) => status < 400)
  const anonymous = success.filter(
    ({ response }) => response.schema && !node(response.schema).$id
  )
  return success.flatMap(({ status, response }) => {
    if (!isJsonContent(response.contentType)) return []
    const hint = `${pascalCase(route.operationId)}Response${anonymous.length > 1 ? status : ''}`
    const body = response.schema
      ? replyBody(builder, route, node(response.schema), hint)
      : undefined
    if (body) markUsage(body, 'encode')
    if (status < 200) return []
    const [statusLine, suffix] = statusText(status)
    return [
      {
        status,
        statusLine,
        function: `${handlerName(route.operationId)}_${suffix}`,
        body,
      },
    ]
  })
}

function parseRoute(builder: CTypeBuilder, route: ApiRoute): ParsedRoute {
  const body = bodyStruct(builder, route)
  const params = pathParameters(route.path).map((name) => param(route, name))
  if ((body || params.length > 0) && !(400 in route.responses)) {
    throw new Error(
      `${routeName(route)} takes a body or parameters, so it needs a 400 response`
    )
  }
  return {
    operationId: route.operationId,
    method: route.method,
    path: route.path,
    summary: route.summary,
    websocket: route.websocket ?? false,
    handler: handlerName(route.operationId),
    params,
    body,
    replies: replies(builder, route),
  }
}

function errorOnlySchemas(api: ApiDefinition): Set<unknown> {
  const all = api.routes.flatMap(responses)
  const success = new Set(
    all
      .filter(({ status }) => status < 400)
      .map(({ response }) => response.schema)
  )
  return new Set(
    all
      .filter(
        ({ status, response }) => status >= 400 && !success.has(response.schema)
      )
      .map(({ response }) => response.schema)
  )
}

function encodeNamedSchemas(builder: CTypeBuilder, api: ApiDefinition): void {
  const errorOnly = errorOnlySchemas(api)
  for (const schema of api.schemas.filter((named) => !errorOnly.has(named))) {
    const id = String(schema.$id)
    const type =
      Array.isArray(schema.anyOf) && !isLiteralUnion(node(schema))
        ? builder.union(node(schema), id, 'schemas')
        : builder.value(node(schema), id, id)
    if (type.kind === 'union') markUsage(type, 'encode')
    if (type.kind === 'object') markUsage(type.struct, 'encode')
  }
}

type Found<T> = { member: string; value: T }

function findField<T>(
  struct: CStruct,
  pick: (field: CField) => T | undefined
): Found<T>[] {
  return struct.fields.flatMap((field) => {
    const picked = pick(field)
    if (picked !== undefined) return [{ member: field.member, value: picked }]
    if (field.value.kind !== 'object') return []
    return findField(field.value.struct, pick).map((found) => ({
      member: `${field.member}.${found.member}`,
      value: found.value,
    }))
  })
}

function only<T>(found: Found<T>[], what: string): Found<T> {
  if (found.length !== 1) {
    throw new Error(`The error body must hold exactly one ${what}`)
  }
  return found[0]
}

function errorModel(builder: CTypeBuilder, api: ApiDefinition): CErrors {
  const body = builder.value(
    { ...node(api.errors.body), $id: 'ErrorBody' },
    'ErrorBody',
    'errors'
  )
  if (body.kind !== 'object')
    throw new Error('The error body must be an object')
  markUsage(body.struct, 'encode')
  const code = only(
    findField<CEnum>(body.struct, (field) =>
      field.value.kind === 'enum' ? field.value.enum : undefined
    ),
    'code enum'
  )
  const message = only(
    findField(body.struct, (field) =>
      field.value.kind === 'textPointer' ? true : undefined
    ),
    'message string'
  )
  const unstated = code.value.values.filter(
    (value) => !(value in api.errors.statuses)
  )
  if (unstated.length > 0) {
    throw new Error(`Error codes without a status: ${unstated.join(', ')}`)
  }
  return {
    body: body.struct,
    code: code.value,
    codeMember: code.member,
    messageMember: message.member,
    statuses: api.errors.statuses,
  }
}

function bodyLimit(route: ParsedRoute): number {
  if (!route.body) return 0
  return Math.max(2 * maxJsonLength(route.body), minimumBodyLimit)
}

/**
 * The C types and routes for an API: a type for every named schema and every schema a route sends or receives,
 * marked with whether it is encoded, decoded or both, and each route's typed handler, parameters, body and replies.
 * Named schemas only error responses use get no type of their own; the error body is `ApiErrorBody`, so it doesn't
 * clash with api_codec's ApiError, and `api_reply_error` sends it. A JSON body may be up to twice the longest compact body its schema allows,
 * and at least 256 bytes.
 * @param api The API definition.
 * @returns The types in declaration order, and the routes.
 * @throws When a schema uses something the C codec doesn't support, or a received type has no bounds.
 */
export default function toCModel(api: ApiDefinition): CApi {
  const builder = cTypeBuilder()
  const routes = api.routes.map((route) => parseRoute(builder, route))
  encodeNamedSchemas(builder, api)
  const errors = errorModel(builder, api)
  checkDecodable(builder.types)
  return {
    types: orderTypes(builder.types),
    limits: api.limits,
    routes: routes.map((route) => ({ ...route, bodyLimit: bodyLimit(route) })),
    errors,
  }
}
