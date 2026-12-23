/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CRoute } from '../../types'
import { cIf, cList } from '../cLayout'
import { constantPrefix, functionPrefix, typeName } from '../cSymbols'
import { cString } from '../cText'

const reject = 'return api_route_reject(req, &error);'

const rejectHelper = [
  'static esp_err_t api_route_reject(httpd_req_t *const req, const ApiError *const error) {',
  '    return web_server_send_error(req, "400 Bad Request", "bad_request", error->message);',
  '}',
  '',
]

/**
 * Whether a route has path parameters or a body to parse, so the server calls a wrapper before its handler.
 * @param route The route.
 * @returns Whether it is wrapped.
 */
export function isWrapped(route: CRoute): boolean {
  return route.params.length > 0 || route.body !== undefined
}

/**
 * The wrapper the server calls for a wrapped route.
 * @param route The route.
 * @returns Such as `api_route_get_slot`.
 */
export function wrapperName(route: CRoute): string {
  return route.handler.replace(/^api_/, 'api_route_')
}

function limitName(route: CRoute): string {
  return `${constantPrefix(route.operationId)}_BODY_LIMIT`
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

/** Bodies that may be longer than this many bytes of JSON are decoded on the heap, off the server task's stack. */
export const HEAP_BODY_LIMIT = 4096

/**
 * Whether a route's body is decoded into memory from the heap.
 * @param route The route.
 */
export const isHeapBody = (route: CRoute) =>
  route.body !== undefined && route.bodyLimit > HEAP_BODY_LIMIT

const read = (route: CRoute, prefix: string, out: string) =>
  `web_server_read_codec(req, ${limitName(route)}, &${prefix}_codec, ${out}, &error)`

function stackBodyLines(route: CRoute, type: string, prefix: string) {
  return [
    `    ${type} body;`,
    ...cIf('    ', `!${read(route, prefix, '&body')}`, reject),
  ]
}

function heapBodyLines(route: CRoute, type: string, prefix: string) {
  return [
    `    ${type} *const body = perf_malloc(PERF_TAG_HTTP, sizeof(${type}));`,
    '    if (!body) return web_server_send_error(req, "500 Internal Server Error", "internal", "Out of memory");',
    `    if (!${read(route, prefix, 'body')}) {`,
    '        perf_free(body);',
    `        ${reject}`,
    '    }',
  ]
}

function bodyLines(route: CRoute): string[] {
  if (!route.body) return []
  const type = typeName(route.body.id)
  const prefix = functionPrefix(route.body.id)
  return isHeapBody(route)
    ? heapBodyLines(route, type, prefix)
    : stackBodyLines(route, type, prefix)
}

function callLines(route: CRoute, values: string[]): string[] {
  if (!isHeapBody(route)) {
    return cList('    ', `return ${route.handler}`, values, ';')
  }
  return [
    ...cList('    ', `const esp_err_t result = ${route.handler}`, values, ';'),
    '    perf_free(body);',
    '    return result;',
  ]
}

function wrapper(route: CRoute): string[] {
  const values = [
    'req',
    ...route.params.map((param) => `(${param.type})${param.name}`),
    ...(route.body ? [isHeapBody(route) ? 'body' : '&body'] : []),
  ]
  return [
    `static esp_err_t ${wrapperName(route)}(httpd_req_t *const req) {`,
    '    ApiError error;',
    ...paramLines(route),
    ...bodyLines(route),
    ...callLines(route, values),
    '}',
    '',
  ]
}

/**
 * The wrappers of the routes that need one, each parsing and checking the path parameters and body, replying 400
 * with the problem, or calling the handler with typed values. Before them come the body limits and the helpers
 * that reply 400.
 * @param routes Every route.
 * @returns The lines.
 */
export default function cRouteWrappers(routes: CRoute[]): string[] {
  const wrapped = routes.filter(isWrapped)
  const withBody = routes.filter((route) => route.body)
  return [
    ...withBody.map(
      (route) => `#define ${limitName(route)} ${route.bodyLimit}`
    ),
    ...(withBody.length > 0 ? [''] : []),
    ...(wrapped.length > 0 ? rejectHelper : []),
    ...wrapped.flatMap(wrapper),
  ]
}
