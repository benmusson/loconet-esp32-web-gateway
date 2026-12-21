/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { IncomingMessage } from 'node:http'
import { api } from '@loconet-web-gateway/api'
import type { ApiRoute } from '@loconet-web-gateway/api-tools'

import { argumentReader } from './arguments.ts'
import type { Handlers } from './handlers.ts'
import { badRequest, notFound, type Reply } from './reply.ts'

type Handler = (...args: unknown[]) => Reply

const pathPattern = (path: string) =>
  new RegExp(`^${path.replace(/\{[^}]+\}/g, '([^/]+)')}$`)

const routes: readonly ApiRoute[] = api.routes

const httpRoutes = routes
  .filter((route) => !route.websocket)
  .map((route) => ({
    route,
    pattern: pathPattern(route.path),
    readArguments: argumentReader(route),
  }))

function findRoute(method: string, path: string) {
  for (const httpRoute of httpRoutes) {
    const match =
      httpRoute.route.method === method && httpRoute.pattern.exec(path)
    if (match) return { ...httpRoute, values: match.slice(1) }
  }
  return null
}

/**
 * Answer a request with the handler for its operation, once its path parameters and body have
 * been checked against the API, as the firmware's generated routes do.
 * @param handlers A handler for each operation.
 * @param request The request.
 * @param path The request's path.
 */
export async function routeRequest(
  handlers: Handlers,
  request: IncomingMessage,
  path: string
): Promise<Reply> {
  const method = (request.method ?? 'GET').toLowerCase()
  const found = findRoute(method, path)
  if (!found) {
    return notFound(`Not in the simulator: ${method.toUpperCase()} ${path}`)
  }
  const args = await found.readArguments(found.values, request)
  if (typeof args === 'string') return badRequest(args)
  const handle = handlers[found.route.operationId as keyof Handlers] as Handler
  return handle(...args)
}
