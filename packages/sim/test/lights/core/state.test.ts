/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import {
  configureLights,
  connectLights,
  createLights,
  disconnectLights,
  lightsStatus,
  nextMessage,
  switchHouse,
  switchVillage,
} from '../../../src/lights/core/index.ts'
import { BOARD, config, EFFECTS, house } from '../houses.ts'

describe('lights state', () => {
  it('starts with the village and every house on, not connected', () => {
    const lights = createLights(config([house('Bakery', 0)]))
    expect(lightsStatus(lights)).toEqual({
      connected: false,
      on: true,
      houses: [{ on: true }],
      board: null,
    })
  })

  it('reports the board only while connected', () => {
    const lights = createLights(config([]))
    connectLights(lights, BOARD, EFFECTS)
    expect(lightsStatus(lights)).toMatchObject({
      connected: true,
      board: BOARD,
    })
    disconnectLights(lights)
    expect(lightsStatus(lights)).toMatchObject({
      connected: false,
      board: null,
    })
  })

  it('keeps switches by position when the houses change, new houses on', () => {
    const lights = createLights(config([house('Bakery', 0), house('Inn', 7)]))
    switchHouse(lights, 1, false)
    switchVillage(lights, false)
    configureLights(
      lights,
      config([house('Bakery', 0), house('Inn', 7), house('Mill', 14)])
    )
    expect(lightsStatus(lights).houses).toEqual([
      { on: true },
      { on: false },
      { on: true },
    ])
    expect(lightsStatus(lights).on).toBe(false)
  })

  it('sets the board up again when the houses change while connected', () => {
    const lights = createLights(config([house('Bakery', 0)]))
    connectLights(lights, { ...BOARD, segment_limit: 2 }, EFFECTS)
    nextMessage(lights)
    configureLights(lights, config([house('Bakery', 3)]))
    expect(nextMessage(lights)).toContain('{"id":0,"start":3,"stop":10,"grp":1')
  })
})
