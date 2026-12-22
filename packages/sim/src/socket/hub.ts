/* SPDX-License-Identifier: GPL-3.0-or-later */

import { createHash } from 'node:crypto'
import type { IncomingMessage } from 'node:http'
import type { Duplex } from 'node:stream'

import {
  CLOSE_OPCODE,
  closeFrame,
  frameReader,
  TEXT_OPCODE,
  textFrame,
} from './frames.ts'

const WEBSOCKET_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11'

/** What a hub does with a client's text message: answer it, or nothing. */
export type TextHandler = (text: string, client: Duplex) => void

/** A set of WebSocket clients sharing one server path. */
export interface WebSocketHub {
  accept: (request: IncomingMessage, socket: Duplex) => Duplex
  send: (client: Duplex, message: unknown) => void
  broadcast: (message: unknown) => void
  count: () => number
  closeAll: () => void
}

/**
 * A WebSocket hub: it completes upgrades, keeps its own clients, reads their text messages and
 * sends JSON to one or all of them.
 * @param onText Called with each text message a client sends.
 */
export function createWebSocketHub(
  onText: TextHandler = () => {}
): WebSocketHub {
  const clients = new Set<Duplex>()

  function accept(request: IncomingMessage, socket: Duplex): Duplex {
    const key = request.headers['sec-websocket-key']
    const accepted = createHash('sha1')
      .update(`${key}${WEBSOCKET_GUID}`)
      .digest('base64')
    socket.write(
      `HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accepted}\r\n\r\n`
    )
    clients.add(socket)
    const drop = () => clients.delete(socket)
    const read = frameReader()
    socket.on('data', (data: Buffer) => {
      for (const frame of read(data)) {
        if (frame.opcode === TEXT_OPCODE)
          onText(frame.payload.toString(), socket)
        if (frame.opcode !== CLOSE_OPCODE) continue
        drop()
        socket.end(closeFrame())
      }
    })
    socket.on('close', drop)
    socket.on('error', drop)
    return socket
  }

  return {
    accept,
    send: (client, message) => client.write(textFrame(JSON.stringify(message))),
    broadcast: (message) => {
      const frame = textFrame(JSON.stringify(message))
      for (const client of clients) client.write(frame)
    },
    count: () => clients.size,
    closeAll: () => {
      for (const client of clients) client.destroy()
      clients.clear()
    },
  }
}
