/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Direction } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'
import {
  clockMinute,
  clockText,
  randomNext,
  randomSeed,
} from '../../src/core/index.ts'
import { sunDay, sunset } from '../../src/lights/core/index.ts'
import {
  activeDay,
  nextStart,
  zoneAhead,
  zoneDistance,
} from '../../src/train/core/index.ts'
import { trainConfig, vectors } from './vectors.ts'

type Date3 = [number, number, number]

interface Pure {
  sun_day: { date: Date3; day: number }[]
  sunset: {
    name: string
    date: Date3
    latitude: number
    longitude: number
    minute: number | null
    within: number
  }[]
  xorshift: { seed: number; values: number[] }[]
  clock: { minute: number; text: string }[]
  schedule: { name: string; config: unknown; minute: number; expect: unknown }[]
  zones: {
    name: string
    config: unknown
    zone: number | null
    direction: Direction
    to?: number
    expect: unknown
  }[]
}

const pure = vectors<Pure>('pure.json')

describe('the pure functions the firmware shares', () => {
  it('count days from 1970', () => {
    for (const { date, day } of pure.sun_day) expect(sunDay(...date)).toBe(day)
  })

  it('find the sunset', () => {
    for (const {
      name,
      date,
      latitude,
      longitude,
      minute,
      within,
    } of pure.sunset) {
      const set = sunset(sunDay(...date), latitude, longitude)
      if (minute === null) expect(set, name).toBeNull()
      else
        expect(
          Math.abs((set ?? Number.NaN) - minute),
          name
        ).toBeLessThanOrEqual(within)
    }
  })

  it('run xorshift32', () => {
    for (const { seed, values } of pure.xorshift) {
      const state = { random: randomSeed(seed) }
      expect(values.map(() => randomNext(state))).toEqual(values)
    }
  })

  it('write and read clock times', () => {
    for (const { minute, text } of pure.clock) {
      expect(clockText(minute)).toBe(text)
      expect(clockMinute(text)).toBe(minute % 1440)
    }
  })

  it('find the active day and the next start', () => {
    for (const { name, config, minute, expect: expected } of pure.schedule) {
      const { schedule } = trainConfig(config)
      expect(
        {
          active_day: activeDay(schedule, minute),
          next_start: nextStart(schedule, minute),
        },
        name
      ).toMatchObject(expected as object)
    }
  })

  it('find the zone ahead and how far a zone is', () => {
    for (const {
      name,
      config,
      zone,
      direction,
      to,
      expect: expected,
    } of pure.zones) {
      const loop = trainConfig(config)
      const actual = {
        ahead: zoneAhead(loop, zone, direction),
        ...(to !== undefined && zone !== null
          ? { distance: zoneDistance(loop, zone, to, direction) }
          : {}),
      }
      expect(actual, name).toMatchObject(expected as object)
    }
  })
})
