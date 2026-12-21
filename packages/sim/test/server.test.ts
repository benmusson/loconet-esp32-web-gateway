/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { AddressInfo } from 'node:net'
import { api } from '@loconet-web-gateway/api'
import type { ApiRoute } from '@loconet-web-gateway/api-tools'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { Handlers } from '../src/api/handlers.ts'
import { createSimServer } from '../src/server.ts'
import { trainWorld } from '../src/train/index.ts'
import { villageConfig } from '../src/train/settings.ts'
import { responseErrors, schemaErrors } from './apiSchemas.ts'

interface Example {
  path?: string
  body?: unknown
  status?: number
}

const SUCCESS = 'success'

const EXAMPLES: Record<keyof Handlers, Example> = {
  getStatus: {},
  getPower: {},
  setPower: { body: { state: 'on' } },
  listSlots: {},
  scanSlots: {},
  getSlot: { path: '/api/slots/5' },
  listSwitches: {},
  getSwitch: { path: '/api/switches/12' },
  setSwitch: { path: '/api/switches/12', body: { direction: 'thrown' } },
  listSensors: {},
  listThrottles: {},
  acquireThrottle: { body: { address: 3 } },
  getThrottle: { path: '/api/throttles/3' },
  driveThrottle: { path: '/api/throttles/3', body: { speed: 10 } },
  releaseThrottle: { path: '/api/throttles/3' },
  getTrain: {},
  driveTrain: { body: { functions: { 1: true } } },
  startTrain: {},
  finishTrain: {},
  stopTrain: {},
  getTrainSettings: {},
  setTrainSettings: { body: villageConfig(() => false) },
  getNetwork: {},
  setNetwork: { body: { ssid: 'Home' } },
  getTime: {},
  setTime: { body: { unix_ms: Date.UTC(2026, 11, 20, 22) } },
  setTimeSettings: { body: { network: true, server: 'time.example.org' } },
  installFirmware: { body: 'firmware' },
  restart: {},
  getLog: {},
  getCrashDump: { status: 404 },
  deleteCrashDump: {},
}

const server = createSimServer()
let base = ''

beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, resolve))
  base = `localhost:${(server.address() as AddressInfo).port}`
})

afterAll(() => {
  server.closeAllConnections()
  server.close()
})

async function call(method: string, path: string, body?: unknown) {
  const response = await fetch(`http://${base}${path}`, {
    method: method.toUpperCase(),
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await response.text()
  const type = response.headers.get('content-type') ?? ''
  const parsed = type.includes('json') ? JSON.parse(text) : text || undefined
  return { status: response.status, body: parsed }
}

const routeFor = (operationId: string) =>
  api.routes.find((route) => route.operationId === operationId) as ApiRoute

describe('the simulated gateway', () => {
  it('answers every route as the API declares', async () => {
    for (const route of api.routes as readonly ApiRoute[]) {
      if (route.websocket) continue
      const example = EXAMPLES[route.operationId as keyof Handlers]
      const answer = await call(
        route.method,
        example.path ?? route.path,
        example.body
      )
      const outcome = answer.status < 300 ? SUCCESS : answer.status
      expect(outcome, route.operationId).toBe(example.status ?? SUCCESS)
      expect(
        responseErrors(route, answer.status, answer.body),
        route.operationId
      ).toBeNull()
    }
  })

  it('refuses a bad drive request and bad settings', async () => {
    const drive = await call('patch', '/api/train', { speed: 300 })
    expect(
      responseErrors(routeFor('driveTrain'), drive.status, drive.body)
    ).toBeNull()
    expect(drive.status).toBe(400)
    const config = villageConfig(() => false)
    const shared = {
      ...config,
      zones: config.zones.map((zone) => ({ ...zone, sensor: 1 })),
    }
    const save = await call('put', '/api/train/settings', shared)
    expect(save.status).toBe(400)
    expect(
      responseErrors(routeFor('setTrainSettings'), save.status, save.body)
    ).toBeNull()
    const twoLights = {
      ...config,
      train: {
        ...config.train,
        functions: [
          { number: 0, label: 'Lights', momentary: false, lights: true },
          { number: 1, label: 'Lamps', momentary: false, lights: true },
        ],
      },
    }
    const lights = await call('put', '/api/train/settings', twoLights)
    expect(lights).toMatchObject({
      status: 400,
      body: { error: { message: 'More than one function is the lights' } },
    })
  })

  it('sets the clock by hand and reports how it was set', async () => {
    const unixMs = Date.UTC(2026, 11, 24, 23, 30)
    const set = await call('post', '/api/system/time', { unix_ms: unixMs })
    expect(set.body).toMatchObject({ source: 'manual' })
    expect(set.body.time.slice(0, 16)).toBe('2026-12-24T18:30')
    const status = await call('get', '/api/status')
    expect(status.body.system.clock).toBe('manual')
    const synced = await call('put', '/api/system/time/settings', {
      network: true,
      server: 'pool.ntp.org',
    })
    expect(synced.body).toMatchObject({
      source: 'network',
      settings: { network: true, server: 'pool.ntp.org' },
    })
  })

  it('checks path parameters and knows only the routes of the API', async () => {
    const slot = await call('get', '/api/slots/0')
    expect(slot.status).toBe(400)
    expect(
      responseErrors(routeFor('getSlot'), slot.status, slot.body)
    ).toBeNull()
    expect((await call('get', '/api/nowhere')).status).toBe(404)
    expect((await call('delete', '/api/power')).status).toBe(404)
  })

  it('serves the built apps', async () => {
    const redirect = await fetch(`http://${base}/station`, {
      redirect: 'manual',
    })
    expect(redirect.headers.get('location')).toBe('/station/')
    const page = await fetch(`http://${base}/station/throttles`)
    expect(page.headers.get('content-type')).toContain('text/html')
    expect((await fetch(`http://${base}/station/missing.js`)).status).toBe(404)
  })

  it('sends a snapshot and events the API allows', async () => {
    const messages: unknown[] = []
    const socket = new WebSocket(`ws://${base}/api/events`)
    socket.addEventListener('message', (event) =>
      messages.push(JSON.parse(String(event.data)))
    )
    await new Promise((resolve) => socket.addEventListener('open', resolve))
    const ticker = setInterval(trainWorld.tick, 50)
    await call('post', '/api/train/start')
    await new Promise((resolve) => setTimeout(resolve, 2500))
    await call('patch', '/api/train', { speed: 20, direction: 'reverse' })
    await call('put', '/api/power', { state: 'off' })
    await new Promise((resolve) => setTimeout(resolve, 500))
    await call('put', '/api/power', { state: 'on' })
    await call('put', '/api/switches/13', { direction: 'closed' })
    await call('post', '/api/train/stop')
    await new Promise((resolve) => setTimeout(resolve, 600))
    clearInterval(ticker)
    socket.close()
    expect(schemaErrors('Snapshot', messages[0])).toBeNull()
    const types = new Set(
      messages.map((message) => (message as { type: string }).type)
    )
    expect([...types]).toEqual(
      expect.arrayContaining(['train', 'throttle', 'slot', 'power', 'packet'])
    )
    for (const message of messages) {
      expect(schemaErrors('Message', message)).toBeNull()
    }
  }, 10_000)
})
