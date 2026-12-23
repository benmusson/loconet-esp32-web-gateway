/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  LightsConfig,
  LightsEffect,
  LightsSettings,
  LightsStatus,
  VillageConfig,
} from '@loconet-web-gateway/api'

import type { Flags } from '../train/settings.ts'
import { readBoard } from './board.ts'
import {
  composeLights,
  configureLights,
  connectLights,
  createLights,
  disconnectLights,
  effectList,
  findHouse,
  houseIndex,
  type LightsSetup,
  lightsConfigProblem,
  lightsStatus,
  type MomentsClock,
  nextMessage,
  partyHouse,
  switchHouse,
  switchVillage,
  tickLights,
  tickMoments,
  usableLights,
} from './core/index.ts'
import { createLightsStore } from './settings.ts'

const FIRST_RETRY_MS = 1000
const LAST_RETRY_MS = 30_000

/** What the lights run on. */
export interface LightsWorldOptions {
  flags: Flags
  now: () => number
  address: string
  village: VillageConfig
  sky: (setup: LightsSetup) => MomentsClock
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
  villageProblem: (village: VillageConfig) => string | null
  useVillage: (village: VillageConfig) => void
  switchVillage: (on: boolean) => LightsStatus
  switchHouse: (building: number, on: boolean) => HouseAnswer
  findHouse: (building: number) => HouseAnswer
  partyHouse: (building: number) => HouseAnswer
}

/**
 * The village lights: they connect to the board in the settings, set its segments up and send
 * changes at most every 100 ms, and try again after 1 s, then twice as long each time up to 30 s,
 * when the board can't be reached.
 * @param options What they run on.
 */
export function createLightsWorld(options: LightsWorldOptions): LightsWorld {
  const { flags, now, sky, report, log = console.warn } = options
  const store = createLightsStore(flags, options.address)
  const lights = createLights(
    usableLights(composeLights(store.config, options.village))
  )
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
    if (tickMoments(lights, sky(lights.config))) publish()
    if (socket?.readyState !== WebSocket.OPEN || !lights.connected) return
    const message = nextMessage(lights)
    if (message) socket.send(message)
  }

  const withBoard = (config: LightsConfig): LightsSetup => ({
    ...lights.config,
    wled: config.wled,
    location: config.location,
    moments: config.moments,
  })

  function configure(config: LightsConfig): LightsSettings {
    const before = lights.config.wled
    store.saved = true
    store.config = config
    configureLights(lights, withBoard(config))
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

  const house = (
    building: number,
    act: (index: number) => void
  ): HouseAnswer => {
    const index = houseIndex(lights, building)
    if (index < 0) return 'no_house'
    act(index)
    publish()
    return 'done'
  }

  function villageProblem(village: VillageConfig): string | null {
    const { setup, problem } = composeLights(store.config, village)
    return problem ?? lightsConfigProblem(setup, lights.board)
  }

  return {
    tick,
    status: () => lightsStatus(lights),
    settings: () => ({ saved: store.saved, config: store.config }),
    effects: () => effectList(lights.effects),
    problem: (config) => lightsConfigProblem(withBoard(config), lights.board),
    configure,
    villageProblem,
    useVillage: (village) => {
      configureLights(
        lights,
        usableLights(composeLights(store.config, village))
      )
      publish()
    },
    switchVillage: (on) => {
      switchVillage(lights, on)
      publish()
      return lightsStatus(lights)
    },
    switchHouse: (building, on) =>
      house(building, (index) => switchHouse(lights, index, on)),
    findHouse: (building) => {
      if (houseIndex(lights, building) < 0) return 'no_house'
      if (!lights.connected) return 'not_connected'
      return house(building, (index) => findHouse(lights, index, now()))
    },
    partyHouse: (building) => {
      if (houseIndex(lights, building) < 0) return 'no_house'
      if (!lights.connected) return 'not_connected'
      return house(building, (index) =>
        partyHouse(lights, index, sky(lights.config).nowMs)
      )
    },
  }
}
