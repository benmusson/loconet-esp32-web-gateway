/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CApi, CErrors, CReply, CRoute } from '../types'
import cErrors, { errorDeclarations } from '../utils/cErrors'
import { cList } from '../utils/cLayout'
import cRouteWrappers, { isWrapped, wrapperName } from '../utils/cRouteWrapper'
import { functionPrefix, typeName } from '../utils/cSymbols'
import { type CFile, cString, docComment } from '../utils/cText'
import wildcardUri from '../utils/wildcardUri'

const httpMethods: Record<string, string> = {
  get: 'HTTP_GET',
  put: 'HTTP_PUT',
  post: 'HTTP_POST',
  patch: 'HTTP_PATCH',
  delete: 'HTTP_DELETE',
}

function request(constant: boolean): string {
  return constant ? 'httpd_req_t *const req' : 'httpd_req_t *req'
}

function pointer(type: string, name: string, constant: boolean): string {
  return `const ${type} *${constant ? 'const ' : ''}${name}`
}

function handlerParameters(route: CRoute): string[] {
  return [
    request(false),
    ...route.params.map((param) => `${param.type} ${param.name}`),
    ...(route.body ? [pointer(typeName(route.body.id), 'body', false)] : []),
  ]
}

function replyParameters(reply: CReply, constant: boolean): string[] {
  const body = reply.body
    ? [pointer(typeName(reply.body.id), 'body', constant)]
    : []
  return [request(constant), ...body]
}

function byMatchOrder(a: CRoute, b: CRoute): number {
  return Number(a.path.includes('{')) - Number(b.path.includes('{'))
}

function routeEntry(route: CRoute): string {
  const handler = isWrapped(route) ? wrapperName(route) : route.handler
  const fields = [
    `.uri = ${cString(wildcardUri(route.path))}`,
    `.method = ${httpMethods[route.method]}`,
    `.handler = ${handler}`,
    ...(route.websocket ? ['.is_websocket = true'] : []),
  ]
  return `    {${fields.join(', ')}},`
}

function routeDeclarations(route: CRoute): string[] {
  return [
    ...docComment(
      `${route.method.toUpperCase()} ${route.path}: ${route.summary}.`
    ),
    ...cList('', `esp_err_t ${route.handler}`, handlerParameters(route), ';'),
    ...route.replies.flatMap((reply) =>
      cList(
        '',
        `esp_err_t ${reply.function}`,
        replyParameters(reply, false),
        ';'
      )
    ),
    '',
  ]
}

function replyBody(reply: CReply): string[] {
  if (reply.body && reply.body.kind !== 'struct') {
    return cList(
      '    ',
      'return web_server_send_with',
      [
        'req',
        cString(reply.statusLine),
        `${functionPrefix(reply.body.id)}_write`,
        'body',
      ],
      ';'
    )
  }
  if (reply.body) {
    const codec = `&${functionPrefix(reply.body.id)}_codec`
    return cList(
      '    ',
      'return web_server_send_codec',
      ['req', cString(reply.statusLine), codec, 'body'],
      ';'
    )
  }
  if (reply.status === 204) {
    return ['    return web_server_send_no_content(req);']
  }
  return [
    `    httpd_resp_set_status(req, ${cString(reply.statusLine)});`,
    '    return httpd_resp_send(req, NULL, 0);',
  ]
}

function replyDefinition(reply: CReply): string[] {
  return [
    ...cList(
      '',
      `esp_err_t ${reply.function}`,
      replyParameters(reply, true),
      ' {'
    ),
    ...replyBody(reply),
    '}',
    '',
  ]
}

function header(routes: CRoute[], errors: CErrors, start: string[]): string {
  return [
    ...start,
    '',
    '#ifndef API_ROUTES_H',
    '#define API_ROUTES_H',
    '',
    '#include <stddef.h>',
    '#include <stdint.h>',
    '',
    '#include "api_types.h"',
    '#include "esp_http_server.h"',
    '',
    ...errorDeclarations(errors),
    ...routes.flatMap(routeDeclarations),
    '/** @brief How many routes api_routes holds, each one URI handler of the server. */',
    `#define API_ROUTE_COUNT ${routes.length}`,
    '',
    'extern const httpd_uri_t api_routes[];',
    'extern const size_t api_routes_count;',
    '',
    '#endif',
    '',
  ].join('\n')
}

function source(routes: CRoute[], errors: CErrors, start: string[]): string {
  return [
    ...start,
    '',
    '#include "api_routes.h"',
    '',
    '#include "perf_counters.h"',
    '#include "web_server.h"',
    '',
    ...cErrors(errors),
    ...cRouteWrappers(routes, errors),
    ...routes.flatMap((route) => route.replies.flatMap(replyDefinition)),
    'const httpd_uri_t api_routes[] = {',
    ...[...routes].sort(byMatchOrder).map(routeEntry),
    '};',
    '',
    'const size_t api_routes_count = sizeof(api_routes) / sizeof(api_routes[0]);',
    '',
    '_Static_assert(sizeof(api_routes) / sizeof(api_routes[0]) == API_ROUTE_COUNT, "API_ROUTE_COUNT is stale");',
    '',
  ].join('\n')
}

/**
 * Generate `api_routes.h` and `api_routes.c`, the C route layer: for each operation a typed handler the
 * application writes, functions that send its success replies, and the route table `api_routes`, with
 * `api_routes_count` entries, for `httpd_register_uri_handler`. A route with path parameters or a JSON body gets
 * a wrapper that parses and checks them, and replies 400 with the problem before the handler runs. Errors go out
 * through `api_reply_error`, with the status the API gives each code. Exact paths
 * come before parameterised ones, so the server's wildcard matching tries them first.
 * @param api The C types and routes, from toCModel.
 * @param start The comment lines both files start with.
 * @returns The header, and the source that defines the wrappers, replies and route table.
 */
export default function toCRoutes(api: CApi, start: string[]): CFile {
  return {
    header: header(api.routes, api.errors, start),
    source: source(api.routes, api.errors, start),
  }
}
