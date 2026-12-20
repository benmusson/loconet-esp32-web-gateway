import type { TSchema } from '@sinclair/typebox'

export type HttpMethod = 'get' | 'put' | 'post' | 'patch' | 'delete'

export interface ApiResponse {
  description: string
  schema?: TSchema
  contentType?: string
}

export interface ApiRoute {
  method: HttpMethod
  path: string
  operationId: string
  tag: string
  summary: string
  description?: string
  params?: Record<string, TSchema>
  body?: TSchema
  bodyContentType?: string
  responses: Record<number, ApiResponse>
  websocket?: boolean
}

export interface ApiTag {
  name: string
  description: string
}

export interface ApiDefinition {
  title: string
  version: string
  summary: string
  description: string
  license: string
  tags: ApiTag[]
  schemas: TSchema[]
  routes: ApiRoute[]
}

/**
 * The names of the `{parameters}` in a route path.
 * @param path A path such as `/api/slots/{slot}`.
 */
export function pathParameters(path: string): string[] {
  return [...path.matchAll(/\{([^}]+)\}/g)].map((match) => match[1])
}

function duplicates(values: string[]): string[] {
  return values.filter((value, index) => values.indexOf(value) !== index)
}

function routeName(route: ApiRoute): string {
  return `${route.method.toUpperCase()} ${route.path}`
}

function routeProblems(route: ApiRoute, tags: Set<string>): string[] {
  const inPath = pathParameters(route.path)
  const declared = Object.keys(route.params ?? {})
  const problems = [
    ...inPath
      .filter((name) => !declared.includes(name))
      .map((name) => `has no schema for path parameter {${name}}`),
    ...declared
      .filter((name) => !inPath.includes(name))
      .map((name) => `declares parameter ${name}, which isn't in the path`),
  ]
  if (!tags.has(route.tag)) problems.push(`uses unknown tag ${route.tag}`)
  if (Object.keys(route.responses).length === 0)
    problems.push('has no responses')
  return problems.map((problem) => `${routeName(route)} ${problem}`)
}

function definitionProblems(api: ApiDefinition): string[] {
  const tags = new Set(api.tags.map((tag) => tag.name))
  return [
    ...duplicates(api.routes.map((route) => route.operationId)).map(
      (id) => `operationId ${id} is used twice`
    ),
    ...duplicates(api.routes.map(routeName)).map(
      (name) => `${name} is defined twice`
    ),
    ...api.schemas
      .filter((schema) => !schema.$id)
      .map(() => 'a named schema has no $id'),
    ...api.routes.flatMap((route) => routeProblems(route, tags)),
  ]
}

/**
 * Check an API definition and return it, so mistakes fail when the definition loads.
 * @param api The routes, tags and named schemas of the API.
 * @returns The same definition.
 * @throws Error listing every problem found.
 */
export default function defineApi(api: ApiDefinition): ApiDefinition {
  const problems = definitionProblems(api)
  if (problems.length > 0) {
    throw new Error(`Invalid API definition:\n${problems.join('\n')}`)
  }
  return api
}
