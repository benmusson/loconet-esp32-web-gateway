/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { IncomingMessage } from 'node:http'
import type { Duplex } from 'node:stream'

import { createWebSocketHub } from './socket/hub.ts'

const events = createWebSocketHub()

/** How many clients of the event WebSocket are connected. */
export const clientCount = () => events.count()

/**
 * Send a message as JSON to every client of the event WebSocket.
 * @param message The event.
 */
export const broadcast = (message: unknown) => events.broadcast(message)

/**
 * Complete an upgrade to the event WebSocket and greet the new client.
 * @param request The upgrade request.
 * @param socket Its socket.
 * @param greeting The first message the client receives.
 */
export function acceptWebSocket(
  request: IncomingMessage,
  socket: Duplex,
  greeting: () => unknown
): void {
  events.send(events.accept(request, socket), greeting())
}
