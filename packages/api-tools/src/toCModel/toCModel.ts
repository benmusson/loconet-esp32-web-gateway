import type {
  ApiDefinition,
  ApiResponse,
  ApiRoute,
  CApi,
  CParam,
  CReply,
  CStruct,
} from '../types'
import checkDecodable from '../utils/checkDecodable'
import { pascalCase } from '../utils/cNames'
import cTypeBuilder, { type CTypeBuilder } from '../utils/cTypeBuilder'
import handlerName from '../utils/handlerName'
import integerType from '../utils/integerType'
import markUsage from '../utils/markUsage'
import maxJsonLength from '../utils/maxJsonLength'
import orderTypes from '../utils/orderTypes'
import pathParameters from '../utils/pathParameters'
import { isLiteralUnion, node, type SchemaNode } from '../utils/schemaNodes'
import statusText from '../utils/statusText'

const json = 'application/json'
const minimumBodyLimit = 256

function routeName(route: ApiRoute): string {
  return `${route.method.toUpperCase()} ${route.path}`
}

function isJson(contentType: string | undefined): boolean {
  return (contentType ?? json) === json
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
  if (!route.body || !isJson(route.bodyContentType)) return undefined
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
  const success = Object.entries(route.responses as Record<string, ApiResponse>)
    .map(([status, response]) => ({ status: Number(status), response }))
    .filter(({ status }) => status < 400)
  const anonymous = success.filter(
    ({ response }) => response.schema && !node(response.schema).$id
  )
  return success.flatMap(({ status, response }) => {
    if (!isJson(response.contentType)) return []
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
        function: `${handlerName(route.operationId, 'api_')}_${suffix}`,
        body,
      },
    ]
  })
}

function errorSchemas(api: ApiDefinition): Set<unknown> {
  const responses = api.routes.flatMap((route) =>
    Object.entries(route.responses as Record<string, ApiResponse>)
  )
  const success = new Set(
    responses
      .filter(([status]) => Number(status) < 400)
      .map(([, response]) => response.schema)
  )
  return new Set(
    responses
      .filter(
        ([status, response]) =>
          Number(status) >= 400 && !success.has(response.schema)
      )
      .map(([, response]) => response.schema)
  )
}

function namedSchemas(api: ApiDefinition): SchemaNode[] {
  const errors = errorSchemas(api)
  return api.schemas.filter((schema) => !errors.has(schema)).map(node)
}

/**
 * The C types and routes for an API: a type for every named schema and every schema a route sends or receives,
 * marked with whether it is encoded, decoded or both, and each route's typed handler, parameters, body and replies.
 * @param api The API definition.
 * Named schemas only error responses use, such as the error body, get no type: api_codec's ApiError and the
 * server's error replies cover them.
 * @returns The types in declaration order, and the routes.
 * @throws When a schema uses something the C codec doesn't support, or a received type has no bounds.
 */
export default function toCModel(api: ApiDefinition): CApi {
  const builder = cTypeBuilder()
  const routes = api.routes.map((route) => {
    const body = bodyStruct(builder, route)
    const params = pathParameters(route.path).map((name) => param(route, name))
    const hasBadRequest = Object.keys(route.responses).includes('400')
    if ((body || params.length > 0) && !hasBadRequest) {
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
      handler: handlerName(route.operationId, 'api_'),
      params,
      body,
      bodyLimit: route.bodyLimit ?? 0,
      replies: replies(builder, route),
    }
  })
  for (const schema of namedSchemas(api)) {
    const type =
      Array.isArray(schema.anyOf) && !isLiteralUnion(schema)
        ? builder.union(schema, String(schema.$id), 'schemas')
        : builder.value(schema, String(schema.$id), String(schema.$id))
    if (type.kind === 'union') markUsage(type, 'encode')
    if (type.kind === 'object') markUsage(type.struct, 'encode')
  }
  checkDecodable(builder.types)
  for (const route of routes) {
    if (route.body && route.bodyLimit === 0) {
      route.bodyLimit = Math.max(
        2 * maxJsonLength(route.body),
        minimumBodyLimit
      )
    }
  }
  return { types: orderTypes(builder.types), routes }
}
