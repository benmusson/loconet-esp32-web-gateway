/* SPDX-License-Identifier: GPL-3.0-or-later */

import { createServer } from 'node:http'

import type { Handlers } from './api/handlers.ts'
import { layoutHandlers } from './api/layout.ts'
import { lightsHandlers } from './api/lights.ts'
import { send } from './api/reply.ts'
import { routeRequest } from './api/router.ts'
import { systemHandlers } from './api/system.ts'
import { throttleHandlers } from './api/throttles.ts'
import { trainHandlers } from './api/train.ts'
import { villageHandlers } from './api/village.ts'
import { serveAsset } from './assets/serveAsset.ts'
import { snapshot } from './snapshot.ts'
import { acceptWebSocket } from './webSocket.ts'

const handlers: Handlers = {
  ...systemHandlers,
  ...layoutHandlers,
  ...throttleHandlers,
  ...trainHandlers,
  ...lightsHandlers,
  ...villageHandlers,
}

const networkDelay = () =>
  new Promise((resolve) => setTimeout(resolve, 60 + Math.random() * 120))

/** The simulated gateway: the API after a network's delay, its WebSocket and the built apps. */
export function createSimServer() {
  const server = createServer(async (request, response) => {
    const path = (request.url ?? '/').split(/[?#]/)[0]
    if (!path.startsWith('/api/')) return serveAsset(path, response)
    await networkDelay()
    send(response, await routeRequest(handlers, request, path))
  })
  server.on('upgrade', (request, socket) =>
    acceptWebSocket(request, socket, snapshot)
  )
  return server
}
