/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import {
  connectLights,
  createLights,
  FIND_MS,
  findHouse,
  MESSAGE_LIMIT,
  nextMessage,
  switchHouse,
  switchVillage,
  tickLights,
} from '../../../src/lights/core/index.ts'
import { BOARD, config, EFFECTS, house } from '../houses.ts'

const LOOK = '"bri":192,"col":[[255,146,39,0]],"fx":0,"sx":128,"ix":128'

function connected(count: number, segmentLimit = 4) {
  const houses = Array.from({ length: count }, (_, index) =>
    house(`House ${index + 1}`, index * 7)
  )
  const lights = createLights(config(houses))
  connectLights(lights, { ...BOARD, segment_limit: segmentLimit }, EFFECTS)
  return lights
}

describe('nextMessage', () => {
  it('sets every house up, then clears the unused segments from the last down', () => {
    const lights = connected(2)
    expect(nextMessage(lights)).toBe(
      `{"on":true,"tt":10,"seg":[{"id":0,"start":0,"stop":7,"grp":1,"spc":0,"of":0,"on":true,${LOOK}},` +
        `{"id":1,"start":7,"stop":14,"grp":1,"spc":0,"of":0,"on":true,${LOOK}},` +
        '{"id":3,"stop":0},{"id":2,"stop":0}]}'
    )
    expect(nextMessage(lights)).toBeNull()
  })

  it('merges switches made between messages into one', () => {
    const lights = connected(3)
    nextMessage(lights)
    switchHouse(lights, 2, false)
    switchHouse(lights, 0, false)
    switchHouse(lights, 0, true)
    expect(nextMessage(lights)).toBe(
      '{"on":true,"tt":10,"seg":[{"id":0,"on":true},{"id":2,"on":false}]}'
    )
  })

  it('turns every house off with the village but keeps their own switches', () => {
    const lights = connected(2)
    nextMessage(lights)
    switchHouse(lights, 1, false)
    switchVillage(lights, false)
    expect(nextMessage(lights)).toBe(
      '{"on":true,"tt":10,"seg":[{"id":0,"on":false},{"id":1,"on":false}]}'
    )
    switchVillage(lights, true)
    expect(nextMessage(lights)).toBe(
      '{"on":true,"tt":10,"seg":[{"id":0,"on":true},{"id":1,"on":false}]}'
    )
  })

  it('splits a long set-up into messages of at most 1428 bytes, in order', () => {
    const lights = connected(32, 32)
    const messages: string[] = []
    for (
      let message = nextMessage(lights);
      message;
      message = nextMessage(lights)
    ) {
      messages.push(message)
    }
    expect(messages.length).toBeGreaterThan(1)
    for (const message of messages) {
      expect(Buffer.byteLength(message)).toBeLessThanOrEqual(MESSAGE_LIMIT)
    }
    const ids = messages.flatMap((message) =>
      JSON.parse(message).seg.map((item: { id: number }) => item.id)
    )
    expect(ids).toEqual(Array.from({ length: 32 }, (_, id) => id))
  })

  it('flashes a found house white and puts it back after 3 s', () => {
    const lights = connected(1, 1)
    nextMessage(lights)
    switchHouse(lights, 0, false)
    nextMessage(lights)
    findHouse(lights, 0, 1000)
    expect(nextMessage(lights)).toBe(
      '{"on":true,"tt":10,"seg":[{"id":0,"on":true,"bri":255,"col":[[255,255,255,255]],"fx":1,"sx":255,"ix":128}]}'
    )
    tickLights(lights, 1000 + FIND_MS - 1)
    expect(nextMessage(lights)).toBeNull()
    tickLights(lights, 1000 + FIND_MS)
    expect(nextMessage(lights)).toBe(
      `{"on":true,"tt":10,"seg":[{"id":0,"on":false,${LOOK}}]}`
    )
  })

  it('sends nothing before the board is connected', () => {
    const lights = createLights(config([house('Bakery', 0)]))
    switchHouse(lights, 0, false)
    expect(nextMessage(lights)).toBeNull()
  })

  it('looks effects up by name and sends RGB colours as three values', () => {
    const lights = createLights(config([house('Bakery', 0)]))
    lights.config.houses[0].look = {
      color: [10, 20, 30],
      brightness: 50,
      effect: 'Breathe',
    }
    connectLights(lights, { ...BOARD, segment_limit: 1 }, EFFECTS)
    expect(nextMessage(lights)).toContain('"bri":50,"col":[[10,20,30]],"fx":2,')
  })
})
