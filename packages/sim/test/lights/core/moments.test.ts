/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import {
  type Change,
  createMoments,
  duskMinute,
  type MomentsClock,
  startParty,
  stepMoments,
  switchedByHand,
} from '../../../src/lights/core/index.ts'
import { config, house } from '../houses.ts'

const DUSK = 980
const LIGHTS_OUT = 1380
const MINUTE_MS = 60_000

const at = (minute: number, nowMs: number): MomentsClock => ({
  nowMs,
  known: true,
  day: 20809 + Math.floor(minute / 1440),
  minute: minute % 1440,
  sunset: 1000,
  cloudCover: null,
})

function village(allOn: boolean, seed = 7) {
  const setup = config([house(1, 0), house(2, 7), house(3, 14), house(4, 21)])
  const moments = createMoments(seed)
  const on = setup.houses.map(() => allOn)
  const step = (minute: number, nowMs: number): Change[] => {
    const changes = stepMoments(moments, setup, at(minute, nowMs), on)
    for (const { house, kind } of changes) {
      if (kind === 'on' || kind === 'party') on[house] = true
      if (kind === 'off') on[house] = false
    }
    return changes
  }
  const lit = () => on.filter(Boolean).length
  return { setup, moments, on, step, lit }
}

describe('moments', () => {
  it('light the houses one at a time at dusk', () => {
    const { step, lit, moments } = village(false)
    expect(step(DUSK - 1, 0)).toEqual([])
    expect(step(DUSK, 1000)).toEqual([
      expect.objectContaining({ kind: 'on', moment: 'dusk' }),
    ])
    expect(moments.sequence?.moment).toBe('dusk')
    expect(step(DUSK, 30_000)).toEqual([])
    step(DUSK, 31_000)
    step(DUSK + 1, 61_000)
    step(DUSK + 1, 91_000)
    expect(lit()).toBe(4)
    step(DUSK + 2, 121_000)
    expect(moments.sequence).toBeNull()
  })

  it('settle every house on the first step', () => {
    expect(village(true).step(600, 0)).toHaveLength(4)
    const evening = village(false)
    evening.step(20 * 60, 0)
    expect(evening.lit()).toBe(4)
    expect(evening.step(20 * 60 + 1, MINUTE_MS)).toEqual([])
  })

  it('darken the houses one at a time at lights out', () => {
    const { step, lit } = village(true)
    step(LIGHTS_OUT - 1, 0)
    expect(step(LIGHTS_OUT, MINUTE_MS)[0]).toMatchObject({
      kind: 'off',
      moment: 'lights_out',
    })
    for (let ms = MINUTE_MS; ms <= MINUTE_MS + 3 * 45_000; ms += 45_000)
      step(LIGHTS_OUT, ms)
    expect(lit()).toBe(0)
  })

  it('keep a building’s own times', () => {
    const { setup, step, on } = village(false)
    setup.houses[0].lights.schedule = { on: '15:00', off: '21:00' }
    step(14 * 60 + 59, 0)
    expect(step(15 * 60, MINUTE_MS)).toEqual([
      { house: 0, kind: 'on', moment: 'dusk' },
    ])
    step(20 * 60 + 59, 2 * MINUTE_MS)
    step(21 * 60, 3 * MINUTE_MS)
    expect(on[0]).toBe(false)
  })

  it('light a dark house for a while at night', () => {
    const { setup, step, lit } = village(false)
    setup.moments.night_life.every_min = 5
    step(LIGHTS_OUT + 30, 0)
    let litAt = -1
    for (let minute = 1; minute < 60 && litAt < 0; minute++) {
      const changes = step(LIGHTS_OUT + 30 + minute, minute * MINUTE_MS)
      if (changes.some(({ moment }) => moment === 'night_life')) litAt = minute
    }
    expect(litAt).toBeGreaterThan(0)
    expect(lit()).toBe(1)
    step(LIGHTS_OUT + 30 + litAt, (litAt + 4) * MINUTE_MS)
    expect(lit()).toBe(0)
  })

  it('end a party and put the house back', () => {
    const { setup, moments, step, on } = village(false)
    step(600, 0)
    expect(startParty(moments, setup, 1, false, 1000)).toEqual([
      { house: 1, kind: 'party', moment: 'house_party' },
    ])
    on[1] = true
    expect(step(603, 1000 + 3 * MINUTE_MS).map(({ kind }) => kind)).toEqual([
      'party_end',
      'off',
    ])
  })

  it('let a switch by hand end a party', () => {
    const { setup, moments, step } = village(true)
    step(20 * 60, 0)
    startParty(moments, setup, 0, true, 0)
    expect(switchedByHand(moments, 0)).toBe(true)
    expect(step(20 * 60 + 5, 5 * MINUTE_MS)).toEqual([])
  })

  it('bring dusk forward under cloud with weather on', () => {
    const { setup } = village(false)
    const cloudy = { ...at(600, 0), cloudCover: 100 }
    expect(duskMinute(setup, cloudy)).toBe(DUSK)
    setup.moments.dusk.weather = true
    expect(duskMinute(setup, cloudy)).toBe(DUSK - 30)
    expect(duskMinute(setup, { ...cloudy, sunset: null })).toBeNull()
  })
})
