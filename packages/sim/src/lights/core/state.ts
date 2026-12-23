/* SPDX-License-Identifier: GPL-3.0-or-later */

import {
  LIGHTS_HOUSE_LIMIT,
  type LightsBoard,
  type LightsStatus,
} from '@loconet-web-gateway/api'

import { createMoments } from './moments.ts'
import { lightsSky } from './tick.ts'

import {
  BOUNDS,
  CLEAR,
  FIND_MS,
  type Lights,
  type LightsSetup,
  LOOK,
  ON,
  TRANSITION,
} from './types.ts'
import { switchedByHand } from './visits.ts'

const segmentLimit = (lights: Lights) =>
  Math.min(lights.board?.segment_limit ?? 0, LIGHTS_HOUSE_LIMIT)

function pendingSetUp(lights: Lights, id: number): number {
  if (!lights.connected) return 0
  if (id < lights.config.houses.length) return BOUNDS | ON | LOOK
  return id < segmentLimit(lights) ? CLEAR : 0
}

function setUp(lights: Lights): void {
  lights.pending = Array.from({ length: LIGHTS_HOUSE_LIMIT }, (_, id) =>
    pendingSetUp(lights, id)
  )
  lights.fade = lights.pending.map(() => TRANSITION)
}

/**
 * Mark what a segment has to send, with its fade. Nothing while disconnected.
 * @param lights The lights.
 * @param id The segment.
 * @param flags What to send.
 * @param fade In tenths of a second.
 */
export function mark(
  lights: Lights,
  id: number,
  flags: number,
  fade = TRANSITION
): void {
  if (!lights.connected) return
  lights.pending[id] |= flags
  lights.fade[id] = fade
}

/**
 * The lights with a configuration, the village and every house on, and the board not connected.
 * @param config The settings.
 * @param seed The moments' random seed.
 */
export function createLights(config: LightsSetup, seed = 1): Lights {
  return {
    config,
    villageOn: true,
    housesOn: config.houses.map(() => true),
    connected: false,
    board: null,
    effects: [],
    pending: [],
    fade: [],
    findUntil: config.houses.map(() => null),
    partyEffect: config.houses.map(() => null),
    moments: createMoments(seed),
    clock: {
      nowMs: 0,
      known: false,
      day: 0,
      minute: 0,
      sunset: null,
      cloudCover: null,
    },
  }
}

/**
 * The board answered and its socket is open: set every segment up.
 * @param lights The lights.
 * @param board What `/json/info` said.
 * @param effects The names from `/json/eff`.
 */
export function connectLights(
  lights: Lights,
  board: LightsBoard,
  effects: string[]
): void {
  lights.connected = true
  lights.board = board
  lights.effects = effects
  lights.findUntil = lights.config.houses.map(() => null)
  setUp(lights)
}

/**
 * The board went away: nothing more is sent until it is back and set up again.
 * @param lights The lights.
 */
export function disconnectLights(lights: Lights): void {
  lights.connected = false
  lights.board = null
  lights.pending = []
  lights.findUntil = lights.config.houses.map(() => null)
}

/**
 * The house of a building, from 0 in segment order, or -1 when the building has no lights.
 * @param lights The lights.
 * @param building The building's id.
 */
export const houseIndex = (lights: Lights, building: number) =>
  lights.config.houses.findIndex((house) => house.building === building)

/**
 * Use new settings. Houses keep their switches by building; new ones start on.
 * @param lights The lights.
 * @param config The settings.
 */
export function configureLights(lights: Lights, config: LightsSetup): void {
  const before = new Map(
    lights.config.houses.map(({ building }, index) => [building, index])
  )
  const was = (building: number) => before.get(building) ?? -1
  lights.housesOn = config.houses.map(
    ({ building }) => lights.housesOn[was(building)] ?? true
  )
  lights.partyEffect = config.houses.map(
    ({ building }) => lights.partyEffect[was(building)] ?? null
  )
  lights.moments.visits = config.houses.map(
    ({ building }) => lights.moments.visits[was(building)]
  )
  lights.config = config
  lights.findUntil = config.houses.map(() => null)
  if (lights.connected) setUp(lights)
}

/**
 * Switch the whole village.
 * @param lights The lights.
 * @param on Whether the village is on.
 */
export function switchVillage(lights: Lights, on: boolean): void {
  lights.villageOn = on
  for (const id of lights.config.houses.keys()) mark(lights, id, ON)
}

/**
 * Switch one house.
 * @param lights The lights.
 * @param index The house, from 0.
 * @param on Whether it is on.
 */
export function switchHouse(lights: Lights, index: number, on: boolean): void {
  lights.housesOn[index] = on
  const partied = switchedByHand(lights.moments, index)
  if (partied) lights.partyEffect[index] = null
  mark(lights, index, partied ? ON | LOOK : ON)
}

/**
 * Flash a house for FIND_MS.
 * @param lights The lights.
 * @param index The house, from 0.
 * @param now The gateway's clock.
 */
export function findHouse(lights: Lights, index: number, now: number): void {
  lights.findUntil[index] = now + FIND_MS
  mark(lights, index, ON | LOOK)
}

/**
 * Put back each house whose flash is over.
 * @param lights The lights.
 * @param now The gateway's clock.
 */
export function tickLights(lights: Lights, now: number): void {
  lights.findUntil.forEach((until, index) => {
    if (until === null || now < until) return
    lights.findUntil[index] = null
    mark(lights, index, ON | LOOK)
  })
}

/**
 * Whether a house is lit: it and the village are both on.
 * @param lights The lights.
 * @param index The house, from 0.
 */
export const houseLit = (lights: Lights, index: number) =>
  lights.villageOn && (lights.housesOn[index] ?? false)

/**
 * The lights as `GET /api/lights` answers.
 * @param lights The lights.
 */
export const lightsStatus = (lights: Lights): LightsStatus => ({
  connected: lights.connected,
  on: lights.villageOn,
  houses: lights.config.houses.map(({ building }, index) => ({
    building,
    on: lights.housesOn[index] ?? true,
  })),
  board: lights.connected ? lights.board : null,
  sky: lightsSky(lights),
})
