/* SPDX-License-Identifier: GPL-3.0-or-later */

import { DEFAULT_TRACK } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import {
  composeLights,
  lightsConfigProblem,
  usableLights,
} from '../../../src/lights/core/index.ts'
import { BOARD, config, house, settings } from '../houses.ts'

describe('lightsConfigProblem', () => {
  it('accepts houses side by side', () => {
    expect(
      lightsConfigProblem(config([house(1, 7), house(2, 0)]), BOARD)
    ).toBeNull()
  })

  it('needs an address while enabled', () => {
    const empty = { ...config([]), wled: { enabled: true, address: '' } }
    expect(lightsConfigProblem(empty, null)).toBe('Enter the board’s address')
    expect(
      lightsConfigProblem(
        { ...empty, wled: { enabled: false, address: '' } },
        null
      )
    ).toBeNull()
  })

  it('refuses houses that share LEDs', () => {
    expect(lightsConfigProblem(config([house(1, 0), house(2, 6)]), null)).toBe(
      'Two houses share LEDs'
    )
  })

  it('checks the board’s LEDs and segments once it is known', () => {
    const late = config([house(1, 220)])
    expect(lightsConfigProblem(late, null)).toBeNull()
    expect(lightsConfigProblem(late, BOARD)).toBe(
      "A house goes past the board's last LED"
    )
    const three = config([house(1, 0), house(2, 7), house(3, 14)])
    expect(lightsConfigProblem(three, { ...BOARD, segment_limit: 2 })).toBe(
      'More houses than the board has segments'
    )
  })
})

describe('composeLights', () => {
  const wled = { enabled: true, address: 'wled.local' }
  const lit = (id: number, firstLed: number) => ({
    id,
    style: 'shop' as const,
    x: 100,
    y: 79,
    name: '',
    mirror: false,
    lights: house(id, firstLed).lights,
  })

  it('makes the lit buildings houses in order of their first LED', () => {
    const { setup, problem } = composeLights(
      { ...settings(), wled },
      {
        buildings: [lit(4, 30), { ...lit(5, 0), lights: null }, lit(6, 2)],
        track: DEFAULT_TRACK,
        scenery: [],
        scenery_saved: true,
      }
    )
    expect(problem).toBeNull()
    expect(setup.houses.map(({ building }) => building)).toEqual([6, 4])
  })

  it('refuses more than 32 lit buildings', () => {
    const buildings = Array.from({ length: 33 }, (_, index) =>
      lit(index + 1, index * 7)
    )
    const composed = composeLights(
      { ...settings(), wled },
      { buildings, track: DEFAULT_TRACK, scenery: [], scenery_saved: true }
    )
    expect(composed.problem).toBe('More than 32 buildings have lights')
    expect(composed.setup.houses.map(({ building }) => building)).toEqual(
      Array.from({ length: 32 }, (_, index) => index + 1)
    )
    expect(usableLights(composed).houses).toEqual([])
  })
})
