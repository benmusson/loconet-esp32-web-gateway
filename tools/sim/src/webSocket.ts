/* SPDX-License-Identifier: GPL-3.0-or-later */

import { createHash } from 'node:crypto'
import type { IncomingMessage } from 'node:http'
import type { Duplex } from 'node:stream'

const WEBSOCKET_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11'
const TEXT_FRAME = 0x81
const CLOSE_OPCODE = 0x8

const clients = new Set<Duplex>()

/** How many WebSocket clients are connected. */
export const clientCount = () => clients.size

/**
 * An unmasked WebSocket text frame.
 * @param text The frame's payload.
 */
function textFrame(text: string): Buffer {
  const data = Buffer.from(text)
  if (data.length < 126) {
    return Buffer.concat([Buffer.from([TEXT_FRAME, data.length]), data])
  }
  if (data.length < 65536) {
    const header = [TEXT_FRAME, 126, data.length >> 8, data.length & 255]
    return Buffer.concat([Buffer.from(header), data])
  }
  const header = Buffer.alloc(10)
  header[0] = TEXT_FRAME
  header[1] = 127
  header.writeBigUInt64BE(BigInt(data.length), 2)
  return Buffer.concat([header, data])
}

/**
 * Send a message as JSON to every connected client.
 * @param message The event.
 */
export function broadcast(message: unknown): void {
  const frame = textFrame(JSON.stringify(message))
  for (const client of clients) client.write(frame)
}

/**
 * Complete a WebSocket upgrade and greet the new client.
 * @param request The upgrade request.
 * @param socket Its socket.
 * @param greeting The first message the client receives.
 */
export function acceptWebSocket(
  request: IncomingMessage,
  socket: Duplex,
  greeting: () => unknown
): void {
  const accept = createHash('sha1')
    .update(`${request.headers['sec-websocket-key']}${WEBSOCKET_GUID}`)
    .digest('base64')
  socket.write(
    `HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`
  )
  clients.add(socket)
  const drop = () => clients.delete(socket)
  socket.on('data', (data: Buffer) => {
    if ((data[0] & 0x0f) !== CLOSE_OPCODE) return
    drop()
    socket.end(Buffer.from([0x88, 0x00]))
  })
  socket.on('close', drop)
  socket.on('error', drop)
  socket.write(textFrame(JSON.stringify(greeting())))
}
