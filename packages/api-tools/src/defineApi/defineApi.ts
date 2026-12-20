import type { ApiDefinition, ApiRoute } from '../types'
import duplicates from '../utils/duplicates'
import pathParameters from '../utils/pathParameters'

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
export default function defineApi<const Api extends ApiDefinition>(
  api: Api
): Api {
  const problems = definitionProblems(api)
  if (problems.length > 0) {
    throw new Error(`Invalid API definition:\n${problems.join('\n')}`)
  }
  return api
}
