/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { LightsBoard, LightsStatus } from '@loconet-web-gateway/api'

import {
  BOUNDS,
  CLEAR,
  DEFAULT_SEGMENT_LIMIT,
  FIND_MS,
  type Lights,
  type LightsSetup,
  LOOK,
  ON,
} from './types.ts'

const segmentLimit = (lights: Lights) =>
  lights.board?.segment_limit ?? DEFAULT_SEGMENT_LIMIT

function setUp(lights: Lights): void {
  const count = lights.config.houses.length
  lights.pending = Array.from({ length: segmentLimit(lights) }, (_, id) =>
    id < count ? BOUNDS | ON | LOOK : CLEAR
  )
}

function mark(lights: Lights, id: number, flags: number): void {
  if (lights.connected) lights.pending[id] |= flags
}

/**
 * The lights with a configuration, the village and every house on, and the board not connected.
 * @param config The settings.
 */
export function createLights(config: LightsSetup): Lights {
  return {
    config,
    villageOn: true,
    housesOn: config.houses.map(() => true),
    connected: false,
    board: null,
    effects: [],
    pending: [],
    findUntil: config.houses.map(() => null),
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
    lights.config.houses.map(({ building }, index) => [
      building,
      lights.housesOn[index] ?? true,
    ])
  )
  lights.config = config
  lights.housesOn = config.houses.map(
    ({ building }) => before.get(building) ?? true
  )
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
  mark(lights, index, ON)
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
})
