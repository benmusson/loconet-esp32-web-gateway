import type { CApi, CReply, CRoute } from '../types'
import { cIf, cList } from '../utils/cLayout'
import { upperCase } from '../utils/cNames'
import { functionPrefix, typeName } from '../utils/cSymbols'
import { cString, docComment, fileHeader } from '../utils/cText'
import wildcardUri from '../utils/wildcardUri'

export interface CRoutesOptions {
  /** The header's file name, such as `api_routes.h`. */
  headerName: string
  /** The include guard, such as `API_ROUTES_H`. */
  guard: string
  /** The name of the generated route array. Its length is `<tableName>_count`. */
  tableName: string
  /** The header toCTypes generated, such as `api_types.h`. */
  typesHeader: string
  /** The SPDX license identifier for the generated files. */
  license: string
  /** Comment lines after the license line, such as where the files came from. */
  notice?: string[]
}

export interface CRoutes {
  header: string
  source: string
}

const httpMethods: Record<string, string> = {
  get: 'HTTP_GET',
  put: 'HTTP_PUT',
  post: 'HTTP_POST',
  patch: 'HTTP_PATCH',
  delete: 'HTTP_DELETE',
}

const reject = 'return api_route_reject(req, &error);'

function isWrapped(route: CRoute): boolean {
  return route.params.length > 0 || route.body !== undefined
}

function wrapperName(route: CRoute): string {
  return route.handler.replace(/^api_/, 'api_route_')
}

function limitName(route: CRoute): string {
  return `API_${upperCase(route.operationId)}_BODY_LIMIT`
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

function paramLines(route: CRoute): string[] {
  return route.params.flatMap((param) => [
    `    int64_t ${param.name};`,
    ...cIf(
      '    ',
      `!api_codec_path_integer(req->uri, ${cString(param.name)}, ${param.minimum}, ${param.maximum}, &${param.name}, &error)`,
      reject
    ),
  ])
}

function bodyLines(route: CRoute): string[] {
  if (!route.body) return []
  return [
    `    cJSON *const json = web_server_read_json(req, ${limitName(route)});`,
    `    if (!json) return api_route_reject_body(req, ${limitName(route)});`,
    `    ${typeName(route.body.id)} body;`,
    `    const bool parsed = ${functionPrefix(route.body.id)}_from_json(json, &body, &error);`,
    '    cJSON_Delete(json);',
    `    if (!parsed) ${reject}`,
  ]
}

function wrapper(route: CRoute): string[] {
  const values = [
    'req',
    ...route.params.map((param) => `(${param.type})${param.name}`),
    ...(route.body ? ['&body'] : []),
  ]
  return [
    `static esp_err_t ${wrapperName(route)}(httpd_req_t *const req) {`,
    '    ApiError error;',
    ...paramLines(route),
    ...bodyLines(route),
    ...cList('    ', `return ${route.handler}`, values, ';'),
    '}',
    '',
  ]
}

function replyBody(reply: CReply): string[] {
  if (reply.body) {
    const encode = `${functionPrefix(reply.body.id)}_to_json(body)`
    return cList(
      '    ',
      'return web_server_send_json',
      ['req', cString(reply.statusLine), encode],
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

const rejectHelper = [
  'static esp_err_t api_route_reject(httpd_req_t *const req, const ApiError *const error) {',
  '    return web_server_send_error(req, "400 Bad Request", "bad_request", error->message);',
  '}',
  '',
]

const rejectBodyHelper = [
  'static esp_err_t api_route_reject_body(httpd_req_t *const req, const size_t limit) {',
  '    ApiError error;',
  ...cList(
    '    ',
    'snprintf',
    [
      'error.message',
      'sizeof(error.message)',
      '"body: must be a JSON object of at most %u bytes"',
      '(unsigned)limit',
    ],
    ';'
  ),
  '    return api_route_reject(req, &error);',
  '}',
  '',
]

function header(routes: CRoute[], options: CRoutesOptions): string {
  return [
    ...fileHeader(options.license, options.notice),
    '',
    `#ifndef ${options.guard}`,
    `#define ${options.guard}`,
    '',
    '#include <stddef.h>',
    '#include <stdint.h>',
    '',
    `#include "${options.typesHeader}"`,
    '#include "esp_http_server.h"',
    '',
    ...routes.flatMap(routeDeclarations),
    `extern const httpd_uri_t ${options.tableName}[];`,
    `extern const size_t ${options.tableName}_count;`,
    '',
    '#endif',
    '',
  ].join('\n')
}

function source(routes: CRoute[], options: CRoutesOptions): string {
  const wrapped = routes.filter(isWrapped)
  const withBody = routes.filter((route) => route.body)
  const table = options.tableName
  return [
    ...fileHeader(options.license, options.notice),
    '',
    `#include "${options.headerName}"`,
    '',
    ...(withBody.length > 0 ? ['#include <stdio.h>', ''] : []),
    '#include "web_server.h"',
    '',
    ...withBody.map(
      (route) => `#define ${limitName(route)} ${route.bodyLimit}`
    ),
    ...(withBody.length > 0 ? [''] : []),
    ...(wrapped.length > 0 ? rejectHelper : []),
    ...(withBody.length > 0 ? rejectBodyHelper : []),
    ...wrapped.flatMap(wrapper),
    ...routes.flatMap((route) => route.replies.flatMap(replyDefinition)),
    `const httpd_uri_t ${table}[] = {`,
    ...[...routes].sort(byMatchOrder).map(routeEntry),
    '};',
    '',
    `const size_t ${table}_count = sizeof(${table}) / sizeof(${table}[0]);`,
    '',
  ].join('\n')
}

/**
 * Generate the C route layer: for each operation a typed handler the application writes, functions that send
 * its success replies, and the route table for `httpd_register_uri_handler`. A route with path parameters or a
 * JSON body gets a wrapper that parses and checks them, and replies 400 with the problem before the handler runs.
 * Exact paths come before parameterised ones, so the server's wildcard matching tries them first.
 * @param api The C types and routes, from toCModel.
 * @param options Names for the header, guard, route table and types header, the license and the notice.
 * @returns The header, and the source that defines the wrappers, replies and route table.
 */
export default function toCRoutes(api: CApi, options: CRoutesOptions): CRoutes {
  return {
    header: header(api.routes, options),
    source: source(api.routes, options),
  }
}
