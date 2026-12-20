import { createServer } from 'node:http'

import { errorReply, type Handler, readBody, send } from './http.ts'
import { handleLayout } from './layout.ts'
import { snapshot } from './snapshot.ts'
import { handleSystem } from './system.ts'
import { handleThrottles } from './throttles.ts'
import { handleTrain } from './train/index.ts'
import { acceptWebSocket } from './webSocket.ts'

const handlers: Handler[] = [
  handleSystem,
  handleTrain,
  handleLayout,
  handleThrottles,
]

const networkDelay = () =>
  new Promise((resolve) => setTimeout(resolve, 60 + Math.random() * 120))

/** The simulated gateway's HTTP and WebSocket server. */
export function createSimServer() {
  const server = createServer(async (request, response) => {
    const method = request.method ?? 'GET'
    const path = (request.url ?? '/').split('?')[0]
    await networkDelay()
    const simRequest = { method, path, body: () => readBody(request) }
    for (const handle of handlers) {
      const answer = await handle(simRequest)
      if (answer) return send(response, answer)
    }
    send(
      response,
      errorReply(404, 'not_found', `Not in the simulator: ${method} ${path}`)
    )
  })
  server.on('upgrade', (request, socket) =>
    acceptWebSocket(request, socket, snapshot)
  )
  return server
}
