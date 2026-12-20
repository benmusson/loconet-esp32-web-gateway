import type { ApiDefinition, ApiRoute } from '../types'
import handlerName from '../utils/handlerName'
import wildcardUri from '../utils/wildcardUri'

export interface CRoutesOptions {
  /** The header's file name, such as `api_routes.h`. */
  headerName: string
  /** The include guard, such as `API_ROUTES_H`. */
  guard: string
  /** Prepended to each handler name, such as `api_`. */
  handlerPrefix: string
  /** The name of the generated route array. Its length is `<tableName>_count`. */
  tableName: string
}

export interface CRoutes {
  header: string
  source: string
}

const httpMethods: Record<ApiRoute['method'], string> = {
  get: 'HTTP_GET',
  put: 'HTTP_PUT',
  post: 'HTTP_POST',
  patch: 'HTTP_PATCH',
  delete: 'HTTP_DELETE',
}

function routeEntry(route: ApiRoute, options: CRoutesOptions): string {
  const fields = [
    `.uri = "${wildcardUri(route.path)}"`,
    `.method = ${httpMethods[route.method]}`,
    `.handler = ${handlerName(route.operationId, options.handlerPrefix)}`,
    ...(route.websocket ? ['.is_websocket = true'] : []),
  ]
  return `    {${fields.join(', ')}},`
}

function byMatchOrder(a: ApiRoute, b: ApiRoute): number {
  return Number(a.path.includes('{')) - Number(b.path.includes('{'))
}

function header(routes: ApiRoute[], options: CRoutesOptions): string {
  const declarations = routes.map(
    (route) =>
      `esp_err_t ${handlerName(route.operationId, options.handlerPrefix)}(httpd_req_t *req);`
  )
  return [
    `#ifndef ${options.guard}`,
    `#define ${options.guard}`,
    '',
    '#include <stddef.h>',
    '',
    '#include "esp_http_server.h"',
    '',
    ...declarations,
    '',
    `extern const httpd_uri_t ${options.tableName}[];`,
    `extern const size_t ${options.tableName}_count;`,
    '',
    '#endif',
    '',
  ].join('\n')
}

function source(routes: ApiRoute[], options: CRoutesOptions): string {
  return [
    `#include "${options.headerName}"`,
    '',
    `const httpd_uri_t ${options.tableName}[] = {`,
    ...routes.map((route) => routeEntry(route, options)),
    '};',
    '',
    `const size_t ${options.tableName}_count = sizeof(${options.tableName}) / sizeof(${options.tableName}[0]);`,
    '',
  ].join('\n')
}

/**
 * Generate C that declares one handler per operation and lists every route for
 * `httpd_register_uri_handler`. Exact paths come before parameterised ones, so the server's
 * wildcard matching tries them first.
 * @param api The API definition.
 * @param options Names for the header, guard, handlers and route table.
 * @returns The header, and the source file that defines the route table.
 */
export default function toCRoutes(
  api: ApiDefinition,
  options: CRoutesOptions
): CRoutes {
  const routes = [...api.routes].sort(byMatchOrder)
  return { header: header(routes, options), source: source(routes, options) }
}
