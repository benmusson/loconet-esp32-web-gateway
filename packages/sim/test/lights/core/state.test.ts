/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import {
  configureLights,
  connectLights,
  createLights,
  disconnectLights,
  lightsSky,
  lightsStatus,
  nextMessage,
  switchHouse,
  switchVillage,
} from '../../../src/lights/core/index.ts'
import { BOARD, config, EFFECTS, house } from '../houses.ts'

describe('lights state', () => {
  it('starts with the village and every house on, not connected', () => {
    const lights = createLights(config([house(1, 0)]))
    expect(lightsStatus(lights)).toEqual({
      connected: false,
      on: true,
      houses: [{ building: 1, on: true }],
      board: null,
      sky: { moment: null, sunset: null, dusk: null, cloud_cover: null },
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

  it('keeps switches by building when the houses change, new houses on', () => {
    const lights = createLights(config([house(1, 0), house(2, 7)]))
    switchHouse(lights, 1, false)
    switchVillage(lights, false)
    configureLights(lights, config([house(3, 0), house(2, 7), house(1, 14)]))
    expect(lightsStatus(lights).houses).toEqual([
      { building: 3, on: true },
      { building: 2, on: false },
      { building: 1, on: true },
    ])
    expect(lightsStatus(lights).on).toBe(false)
  })

  it('sets the board up again when the houses change while connected', () => {
    const lights = createLights(config([house(1, 0)]))
    connectLights(lights, { ...BOARD, segment_limit: 2 }, EFFECTS)
    nextMessage(lights)
    configureLights(lights, config([house(1, 3)]))
    expect(nextMessage(lights)).toContain('{"id":0,"start":3,"stop":10,"grp":1')
  })

  it('sets up every house and clears no more than 32 segments, whatever the board says', () => {
    const lights = createLights(
      config([house(1, 0), house(2, 7), house(3, 14)])
    )
    connectLights(lights, { ...BOARD, segment_limit: 2 }, EFFECTS)
    expect(lights.pending.slice(0, 4)).toEqual([7, 7, 7, 0])
    connectLights(lights, { ...BOARD, segment_limit: 100 }, EFFECTS)
    expect(lights.pending).toHaveLength(32)
    expect(lights.pending.slice(3).every((flags) => flags === 8)).toBe(true)
  })

  it('reports cloud cover only from 0 to 100', () => {
    const lights = createLights(config([]))
    lights.config.moments.dusk.weather = true
    lights.clock = { ...lights.clock, cloudCover: 150 }
    expect(lightsSky(lights).cloud_cover).toBeNull()
    lights.clock = { ...lights.clock, cloudCover: 40 }
    expect(lightsSky(lights).cloud_cover).toBe(40)
  })
})
