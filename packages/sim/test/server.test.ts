/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { AddressInfo } from 'node:net'
import { api, DEFAULT_TRACK, LightsConfig } from '@loconet-web-gateway/api'
import type { ApiRoute } from '@loconet-web-gateway/api-tools'
import { Value } from '@sinclair/typebox/value'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { Handlers } from '../src/api/handlers.ts'
import { lightsWorld } from '../src/lights/index.ts'
import { createSimServer } from '../src/server.ts'
import { trainWorld } from '../src/train/index.ts'
import { villageConfig } from '../src/train/settings.ts'
import { exampleVillage } from '../src/village/store.ts'
import { createStandInWled } from '../src/wled/standIn.ts'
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
  getTrainLearn: {},
  learnTrain: {},
  getTrainSettings: {},
  setTrainSettings: { body: villageConfig(() => false) },
  getNetwork: {},
  setNetwork: { body: { ssid: 'Home' } },
  getTime: {},
  setTime: { body: { unix_ms: Date.UTC(2026, 11, 20, 22) } },
  setTimeSettings: { body: { network: true, server: 'time.example.org' } },
  installFirmware: { body: 'firmware' },
  restart: {},
  getPerformance: {},
  getLog: {},
  getCrashDump: { status: 404 },
  deleteCrashDump: {},
  getLights: {},
  switchLights: { body: { on: true } },
  switchBuilding: { path: '/api/lights/buildings/3', body: { on: true } },
  findBuilding: { path: '/api/lights/find/3', status: 409 },
  startHouseParty: { path: '/api/lights/party/3', status: 409 },
  listLightsEffects: {},
  discoverLights: {},
  getLightsSettings: {},
  setLightsSettings: {
    body: {
      ...Value.Create(LightsConfig),
      wled: { enabled: true, address: 'localhost:5301' },
    },
  },
  getVillage: {},
  setVillage: { body: exampleVillage() },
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
  }, 15_000)

  it('words its errors as the firmware does', async () => {
    const texts = [
      [
        await call('get', '/api/slots/99'),
        "This slot hasn't been seen on the bus",
      ],
      [
        await call('get', '/api/switches/999'),
        "This switch hasn't been seen on the bus",
      ],
      [
        await call('get', '/api/throttles/1234'),
        'The gateway holds no throttle for this loco',
      ],
      [
        await call('patch', '/api/throttles/0', { functions: { 12: true } }),
        'F9 to F28 need a DCC address; loco 0 has none',
      ],
      [
        await call('put', '/api/lights/buildings/999', { on: true }),
        'No building with lights has that id',
      ],
    ] as const
    for (const [answer, message] of texts) {
      expect(answer.body.error.message).toBe(message)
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

  it('refuses a village whose buildings share an id or LEDs', async () => {
    const [first, second, third] = exampleVillage().buildings
    const twice = await call('put', '/api/village', {
      buildings: [first, { ...second, id: first.id }],
      track: DEFAULT_TRACK,
      scenery: [],
      scenery_saved: true,
    })
    expect(twice).toMatchObject({
      status: 400,
      body: { error: { message: 'Two buildings share an id' } },
    })
    const sharing = await call('put', '/api/village', {
      buildings: [
        third,
        { ...second, lights: { ...third.lights, first_led: 3 } },
      ],
      track: DEFAULT_TRACK,
      scenery: [],
      scenery_saved: true,
    })
    expect(sharing).toMatchObject({
      status: 400,
      body: { error: { message: 'Two houses share LEDs' } },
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

  it('sets up and drives the stand-in board’s segments', async () => {
    const wled = createStandInWled(() => {})
    await new Promise<void>((resolve) => wled.server.listen(0, resolve))
    const address = `localhost:${(wled.server.address() as AddressInfo).port}`
    const messages: unknown[] = []
    const socket = new WebSocket(`ws://${base}/api/events`)
    socket.addEventListener('message', (event) =>
      messages.push(JSON.parse(String(event.data)))
    )
    await new Promise((resolve) => socket.addEventListener('open', resolve))
    const ticker = setInterval(lightsWorld.tick, 50)
    const wait = (ms: number) =>
      new Promise((resolve) => setTimeout(resolve, ms))
    const checked = async (
      operationId: string,
      ...request: [string, string, unknown?]
    ) => {
      const answer = await call(...request)
      expect(
        responseErrors(routeFor(operationId), answer.status, answer.body)
      ).toBeNull()
      return answer
    }
    const quiet = Value.Create(LightsConfig)
    quiet.moments.night_life.enabled = false
    const config = { ...quiet, wled: { enabled: true, address } }
    const example = exampleVillage().buildings
    const village = {
      buildings: [
        { ...example[2], lights: { ...example[2].lights, first_led: 14 } },
        { ...example[5], lights: { ...example[5].lights, first_led: 0 } },
        example[0],
      ],
      track: DEFAULT_TRACK,
      scenery: [],
      scenery_saved: true,
    }
    await checked('setVillage', 'put', '/api/village', village)
    await checked('setLightsSettings', 'put', '/api/lights/settings', config)
    await wait(600)
    expect(lightsWorld.status().connected).toBe(true)
    expect(wled.state.seg.map(({ start, stop }) => [start, stop])).toEqual([
      [0, 7],
      [14, 21],
    ])
    expect(wled.state.seg[0]).toMatchObject({ fx: 102, bri: 192, on: true })
    const effects = await checked(
      'listLightsEffects',
      'get',
      '/api/lights/effects'
    )
    expect(effects.body).toContainEqual({ id: 102, name: 'Candle Multi' })
    const off = await checked(
      'switchBuilding',
      'put',
      '/api/lights/buildings/3',
      {
        on: false,
      }
    )
    expect(off.body.houses).toEqual([
      { building: 6, on: true },
      { building: 3, on: false },
    ])
    expect(
      (await call('put', '/api/lights/buildings/1', { on: true })).status
    ).toBe(404)
    const found = await checked('findBuilding', 'post', '/api/lights/find/6')
    expect(found.status).toBe(202)
    await wait(300)
    expect(wled.state.seg[1].on).toBe(false)
    expect(wled.state.seg[0]).toMatchObject({
      fx: 1,
      bri: 255,
      col: [
        [255, 255, 255, 255],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
    })
    await wait(3000)
    expect(wled.state.seg[0]).toMatchObject({ fx: 102, bri: 192 })
    await checked('switchLights', 'put', '/api/lights', { on: false })
    await wait(300)
    expect(wled.state.seg.map(({ on }) => on)).toEqual([false, false])
    await call('put', '/api/lights/settings', {
      ...config,
      wled: { enabled: false, address },
    })
    await wait(200)
    clearInterval(ticker)
    socket.close()
    wled.closeClients()
    wled.server.close()
    expect(lightsWorld.status().connected).toBe(false)
    const lights = messages.filter(
      (message) => (message as { type: string }).type === 'lights'
    )
    expect(lights.length).toBeGreaterThan(3)
    for (const message of messages) {
      expect(schemaErrors('Message', message)).toBeNull()
    }
  }, 10_000)
})
