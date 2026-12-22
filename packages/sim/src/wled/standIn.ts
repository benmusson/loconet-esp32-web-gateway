/* SPDX-License-Identifier: GPL-3.0-or-later */

import { readFileSync } from 'node:fs'
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http'

import { createWebSocketHub } from '../socket/hub.ts'
import { LED_COUNT, wledInfo } from './info.ts'
import { wledPage } from './page.ts'
import {
  applyWledUpdate,
  createWledState,
  type WledState,
  type WledUpdate,
} from './state.ts'

/** The largest message WLED takes over its WebSocket; it ignores anything longer. */
export const WLED_MESSAGE_LIMIT = 1428

const EFFECTS: string[] = JSON.parse(
  readFileSync(new URL('./effects-0.14.0.json', import.meta.url), 'utf8')
)

function parseUpdate(text: string): WledUpdate | null {
  try {
    const value = JSON.parse(text)
    return typeof value === 'object' && value !== null ? value : null
  } catch {
    return null
  }
}

const readBody = (request: IncomingMessage) =>
  new Promise<string>((resolve) => {
    let text = ''
    request.on('data', (chunk) => {
      text += chunk
    })
    request.on('end', () => resolve(text))
  })

function sendJson(response: ServerResponse, value: unknown, status = 200) {
  response.writeHead(status, { 'Content-Type': 'application/json' })
  response.end(JSON.stringify(value))
}

/**
 * A stand-in for the village's WLED 0.14 board: `/json/info`, `/json/eff`, `/json/state` and the
 * `/ws` WebSocket, which takes state updates of up to WLED_MESSAGE_LIMIT bytes and tells every
 * client the new state, plus a page at `/` that draws the LEDs as the village would show them.
 * @param log Where it reports a message it ignores.
 */
export function createStandInWled(log: (line: string) => void = console.warn) {
  const started = Date.now()
  const state: WledState = createWledState(LED_COUNT)
  const info = () =>
    wledInfo(state, EFFECTS.length, Math.floor((Date.now() - started) / 1000))
  const full = () => ({ state, info: info() })

  const hub = createWebSocketHub((text) => {
    apply(text)
  })

  function apply(text: string): boolean {
    if (Buffer.byteLength(text) > WLED_MESSAGE_LIMIT) {
      log(`stand-in WLED: ignored a ${Buffer.byteLength(text)} byte message`)
      return false
    }
    const update = parseUpdate(text)
    if (!update) return false
    applyWledUpdate(state, update, LED_COUNT)
    hub.broadcast(full())
    return true
  }

  const server = createServer(async (request, response) => {
    const path = (request.url ?? '/').split(/[?#]/)[0]
    if (path === '/') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      response.end(wledPage)
      return
    }
    if (path === '/json/info') return sendJson(response, info())
    if (path === '/json/eff') return sendJson(response, EFFECTS)
    if (path === '/json/state' && request.method === 'POST') {
      return sendJson(response, { success: apply(await readBody(request)) })
    }
    if (path === '/json/state') return sendJson(response, state)
    if (path === '/json')
      return sendJson(response, { ...full(), effects: EFFECTS })
    sendJson(response, { error: 'not found' }, 404)
  })
  server.on('upgrade', (request, socket) => {
    hub.send(hub.accept(request, socket), full())
  })
  server.on('close', hub.closeAll)

  return { server, state, clients: hub.count, closeClients: hub.closeAll }
}

/** A running stand-in board. */
export type StandInWled = ReturnType<typeof createStandInWled>
