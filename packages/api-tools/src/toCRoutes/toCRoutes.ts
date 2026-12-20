import { type ApiDefinition, type ApiRoute, pathParameters } from '../defineApi'

export interface CRoutesOptions {
  /** The include guard, such as `API_ROUTES_H`. */
  guard: string
  /** Prepended to each handler name, such as `api_`. */
  handlerPrefix: string
  /** The name of the generated route array. */
  tableName: string
}

const httpMethods: Record<ApiRoute['method'], string> = {
  get: 'HTTP_GET',
  put: 'HTTP_PUT',
  post: 'HTTP_POST',
  patch: 'HTTP_PATCH',
  delete: 'HTTP_DELETE',
}

/**
 * The C handler name for an operation: `getSlot` becomes `api_get_slot`.
 * @param operationId The route's operationId.
 * @param prefix The handler prefix.
 */
export function handlerName(operationId: string, prefix: string): string {
  return (
    prefix +
    operationId.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)
  )
}

function wildcardUri(route: ApiRoute): string {
  const parameters = pathParameters(route.path)
  if (
    parameters.length > 1 ||
    (parameters.length === 1 && !route.path.endsWith('}'))
  ) {
    throw new Error(
      `${route.path}: the ESP-IDF HTTP server only matches a parameter as the last path segment`
    )
  }
  return route.path.replace(/\{[^}]+\}$/, '*')
}

function routeEntry(route: ApiRoute, options: CRoutesOptions): string {
  const fields = [
    `.uri = "${wildcardUri(route)}"`,
    `.method = ${httpMethods[route.method]}`,
    `.handler = ${handlerName(route.operationId, options.handlerPrefix)}`,
    ...(route.websocket ? ['.is_websocket = true'] : []),
  ]
  return `    {${fields.join(', ')}},`
}

function byMatchOrder(a: ApiRoute, b: ApiRoute): number {
  return Number(a.path.includes('{')) - Number(b.path.includes('{'))
}

/**
 * Generate a C header that declares one handler per operation and lists every route for
 * `httpd_register_uri_handler`. Exact paths come before parameterised ones, so the server's
 * wildcard matching tries them first.
 * @param api The API definition.
 * @param options Names for the guard, handlers and route table.
 * @returns The header's text.
 */
export default function toCRoutes(
  api: ApiDefinition,
  options: CRoutesOptions
): string {
  const routes = [...api.routes].sort(byMatchOrder)
  const declarations = routes.map(
    (route) =>
      `esp_err_t ${handlerName(route.operationId, options.handlerPrefix)}(httpd_req_t *req);`
  )
  return [
    `#ifndef ${options.guard}`,
    `#define ${options.guard}`,
    '',
    '#include "esp_http_server.h"',
    '',
    ...declarations,
    '',
    `static const httpd_uri_t ${options.tableName}[] = {`,
    ...routes.map((route) => routeEntry(route, options)),
    '};',
    '',
    '#endif',
    '',
  ].join('\n')
}
