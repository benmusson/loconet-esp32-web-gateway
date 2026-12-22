/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  LightsConfig,
  LightsEffect,
  LightsSettings,
  LightsStatus,
} from '@loconet-web-gateway/api'

import type { Flags } from '../train/settings.ts'
import { readBoard } from './board.ts'
import {
  configureLights,
  connectLights,
  createLights,
  disconnectLights,
  effectList,
  findHouse,
  lightsConfigProblem,
  lightsStatus,
  nextMessage,
  switchHouse,
  switchVillage,
  tickLights,
} from './core/index.ts'
import { createLightsStore } from './settings.ts'

const FIRST_RETRY_MS = 1000
const LAST_RETRY_MS = 30_000

/** What the lights run on. */
export interface LightsWorldOptions {
  flags: Flags
  now: () => number
  address: string
  report: (status: LightsStatus) => void
  log?: (line: string) => void
}

/** The answer to a request about one house. */
export type HouseAnswer = 'done' | 'no_house' | 'not_connected'

/** The village lights: the firmware's lights logic, talking to a WLED board over its WebSocket. */
export interface LightsWorld {
  tick: () => void
  status: () => LightsStatus
  settings: () => LightsSettings
  effects: () => LightsEffect[]
  problem: (config: LightsConfig) => string | null
  configure: (config: LightsConfig) => LightsSettings
  switchVillage: (on: boolean) => LightsStatus
  switchHouse: (house: number, on: boolean) => HouseAnswer
  findHouse: (house: number) => HouseAnswer
}

/**
 * The village lights: they connect to the board in the settings, set its segments up and send
 * changes at most every 100 ms, and try again after 1 s, then twice as long each time up to 30 s,
 * when the board can't be reached.
 * @param options What they run on.
 */
export function createLightsWorld(options: LightsWorldOptions): LightsWorld {
  const { flags, now, report, log = console.warn } = options
  const store = createLightsStore(flags, options.address)
  const lights = createLights(store.config)
  let socket: WebSocket | null = null
  let connecting = false
  let generation = 0
  let retryAt = 0
  let retryMs = FIRST_RETRY_MS
  const publish = () => report(lightsStatus(lights))

  function drop(): void {
    generation++
    connecting = false
    socket?.close()
    socket = null
    const was = lights.connected
    disconnectLights(lights)
    if (was) publish()
  }

  function retryLater(reason: string): void {
    log(`lights: ${reason}; trying again in ${retryMs / 1000} s`)
    drop()
    retryAt = now() + retryMs
    retryMs = Math.min(LAST_RETRY_MS, retryMs * 2)
  }

  async function connect(): Promise<void> {
    connecting = true
    const mine = generation
    const { address } = lights.config.wled
    try {
      const { board, effects } = await readBoard(address)
      if (mine !== generation) return
      const opened = new WebSocket(`ws://${address}/ws`)
      socket = opened
      opened.addEventListener('open', () => {
        if (mine !== generation) return
        connecting = false
        retryMs = FIRST_RETRY_MS
        connectLights(lights, board, effects)
        publish()
      })
      opened.addEventListener('close', () => {
        if (mine === generation) retryLater(`${address} closed the connection`)
      })
    } catch (error) {
      if (mine === generation)
        retryLater(`${address}: ${(error as Error).message}`)
    }
  }

  function tick(): void {
    const at = now()
    const { enabled } = lights.config.wled
    if (!enabled && socket) drop()
    if (enabled && !socket && !connecting && at >= retryAt) connect()
    tickLights(lights, at)
    if (socket?.readyState !== WebSocket.OPEN || !lights.connected) return
    const message = nextMessage(lights)
    if (message) socket.send(message)
  }

  function configure(config: LightsConfig): LightsSettings {
    const before = lights.config.wled
    store.saved = true
    store.config = config
    configureLights(lights, config)
    const moved =
      before.address !== config.wled.address ||
      before.enabled !== config.wled.enabled
    if (moved) {
      drop()
      retryAt = 0
      retryMs = FIRST_RETRY_MS
    }
    publish()
    return { saved: true, config }
  }

  const house = (number: number, act: (index: number) => void): HouseAnswer => {
    if (number > lights.config.houses.length) return 'no_house'
    act(number - 1)
    publish()
    return 'done'
  }

  return {
    tick,
    status: () => lightsStatus(lights),
    settings: () => ({ saved: store.saved, config: lights.config }),
    effects: () => effectList(lights.effects),
    problem: (config) => lightsConfigProblem(config, lights.board),
    configure,
    switchVillage: (on) => {
      switchVillage(lights, on)
      publish()
      return lightsStatus(lights)
    },
    switchHouse: (number, on) =>
      house(number, (index) => switchHouse(lights, index, on)),
    findHouse: (number) => {
      if (number > lights.config.houses.length) return 'no_house'
      if (!lights.connected) return 'not_connected'
      return house(number, (index) => findHouse(lights, index, now()))
    },
  }
}
