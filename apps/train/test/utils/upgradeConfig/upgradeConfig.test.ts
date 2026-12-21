/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import upgradeConfig from '../../../src/utils/upgradeConfig'

const bell = { number: 1, label: 'Bell', momentary: true }

function version3(overrides: Record<string, unknown> = {}) {
  const { train: _, schedule: __, ...rest } = trainConfig()
  return {
    ...rest,
    address: 4,
    speed_limit: 90,
    lights_function: 0,
    functions: [{ number: 0, label: 'Lights', momentary: false }, bell],
    hours: {
      enabled: true,
      open: '16:30',
      close: '00:30',
      time_zone: 'CET-1CEST',
    },
    ...overrides,
  }
}

describe('upgradeConfig', () => {
  it('keeps a configuration that is up to date', () => {
    const config = trainConfig()
    expect(upgradeConfig(config)).toEqual(config)
  })
  it('leaves guest mode behind', () => {
    const config = trainConfig()
    expect(upgradeConfig({ ...config, guest_mode: true })).toEqual(config)
  })
  it('moves a version 3 loco and its buttons under train', () => {
    const upgraded = upgradeConfig(version3())
    expect(upgraded?.train).toEqual({
      address: 4,
      speed_limit: 90,
      functions: [
        { number: 0, label: 'Lights', momentary: false, lights: true },
        { ...bell, lights: false },
      ],
    })
    expect(upgraded).not.toHaveProperty('lights_function')
    expect(upgraded).not.toHaveProperty('address')
  })
  it('gives every day the version 3 hours as its start and stop', () => {
    const upgraded = upgradeConfig(version3())
    expect(upgraded?.schedule.enabled).toBe(true)
    expect(upgraded?.schedule.time_zone).toBe('CET-1CEST')
    expect(upgraded?.schedule.days).toHaveLength(7)
    for (const day of upgraded?.schedule.days ?? []) {
      expect(day).toEqual({ enabled: true, start: '16:30', stop: '00:30' })
    }
    expect(upgraded).not.toHaveProperty('hours')
  })
  it('moves each day’s hours to the schedule', () => {
    const { schedule, ...rest } = trainConfig()
    const hours = {
      ...schedule,
      days: schedule.days.map(({ enabled, start, stop }) => ({
        enabled,
        open: start,
        close: stop,
      })),
    }
    expect(upgradeConfig({ ...rest, hours })).toEqual(trainConfig())
  })
  it('makes the button that had the lights a toggle', () => {
    const upgraded = upgradeConfig(version3({ lights_function: 1 }))
    expect(upgraded?.train.functions).toEqual([
      { number: 0, label: 'Lights', momentary: false, lights: false },
      { ...bell, momentary: false, lights: true },
    ])
  })
  it('adds a Lights button when no button had the lights’ number', () => {
    const upgraded = upgradeConfig(
      version3({ lights_function: 5, functions: [bell] })
    )
    expect(upgraded?.train.functions).toEqual([
      { ...bell, lights: false },
      { number: 5, label: 'Lights', momentary: false, lights: true },
    ])
  })
  it('marks no lights when version 3 had none', () => {
    const upgraded = upgradeConfig(version3({ lights_function: null }))
    expect(upgraded?.train.functions.some((button) => button.lights)).toBe(
      false
    )
  })
  it('makes a timetable and a schedule from an earlier configuration', () => {
    const { timetable: _, hours: __, zones } = version3()
    const upgraded = upgradeConfig({
      ...version3(),
      timetable: undefined,
      hours: undefined,
      cruise_speed: 40,
      guest_mode: true,
      zones: zones.map((zone) => ({ ...zone, dwell_s: 20 })),
      schedule: {
        enabled: false,
        start: '16:30',
        end: '20:00',
        time_zone: 'GMT0BST,M3.5.0/1,M10.5.0',
      },
    })
    expect(upgraded?.zones).toEqual(zones)
    expect(upgraded).not.toHaveProperty('guest_mode')
    expect(upgraded?.schedule.enabled).toBe(false)
    expect(upgraded?.schedule.time_zone).toBe('GMT0BST,M3.5.0/1,M10.5.0')
    expect(upgraded?.schedule.days[6]).toEqual({
      enabled: true,
      start: '16:30',
      stop: '20:00',
    })
    expect(upgraded?.train.functions[0].lights).toBe(true)
    expect(upgraded?.timetable).toMatchObject({
      regular_speed: 40,
      leisurely_speed: 26,
      express_speed: 56,
      dwell_min_s: 15,
      dwell_max_s: 30,
    })
  })
  it('is null for anything else', () => {
    expect(upgradeConfig({ zones: [] })).toBeNull()
    expect(upgradeConfig(null)).toBeNull()
  })
})
