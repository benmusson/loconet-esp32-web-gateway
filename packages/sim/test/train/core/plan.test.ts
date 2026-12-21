/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import {
  buildPlan,
  randomNext,
  randomSeed,
  tripAfter,
} from '../../../src/train/core/index.ts'
import { trainAt } from './trainAt.ts'

describe('plan', () => {
  it('runs xorshift32 like the firmware', () => {
    const state = { random: randomSeed(1) }
    expect([randomNext(state), randomNext(state), randomNext(state)]).toEqual([
      270369, 67634689, 2647435461,
    ])
    expect(randomSeed(0)).toBe(0x9e3779b9)
  })

  it('plans four trips between the stations from a station', () => {
    const train = trainAt(2)
    buildPlan(train, true)
    expect(train.plan).toHaveLength(4)
    expect(train.plan[0]).toMatchObject({ from: 2, to: 4, dwell_s: 0 })
    for (const [index, trip] of train.plan.entries()) {
      if (index > 0) expect(trip.from).toBe(train.plan[index - 1].to)
      expect(trip.to).not.toBe(trip.from)
    }
  })

  it('heads for the next station from between stations', () => {
    const train = trainAt(3)
    buildPlan(train, false)
    expect(train.plan[0]).toMatchObject({ from: null, to: 4, laps: 0 })
  })

  it('keeps waits and laps within the timetable', () => {
    const train = trainAt(2)
    for (let index = 0; index < 200; index++) {
      const trip = tripAfter(train.config, train, {
        to: 2,
        direction: 'forward',
      })
      expect(trip.laps).toBeLessThanOrEqual(
        train.config.timetable.extra_laps_max
      )
      expect(trip.dwell_s).toBeGreaterThanOrEqual(15)
      expect(trip.dwell_s).toBeLessThanOrEqual(45)
    }
  })

  it('plans one trip when finishing', () => {
    const train = trainAt(2)
    train.finishing = true
    buildPlan(train, true)
    expect(train.plan).toHaveLength(1)
  })
})
