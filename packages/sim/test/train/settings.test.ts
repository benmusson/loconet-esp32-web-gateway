/* SPDX-License-Identifier: GPL-3.0-or-later */

import { TrainConfig } from '@loconet-web-gateway/api'
import { composedDefault } from '@loconet-web-gateway/api-tools'
import { describe, expect, it } from 'vitest'
import { createSettings, villageConfig } from '../../src/train/settings.ts'
import { schemaErrors } from '../apiSchemas.ts'

describe('settings', () => {
  it('starts never set up with the schema defaults with --fresh', () => {
    const fresh = createSettings((name) => name === 'fresh')
    expect(fresh.saved).toBe(false)
    expect(fresh.config).toEqual(composedDefault(TrainConfig as never).value)
  })

  it('comes set up with the village otherwise', () => {
    const village = createSettings(() => false)
    expect(village.saved).toBe(true)
    expect(schemaErrors('TrainConfig', village.config)).toBeNull()
    expect(
      village.config.zones
        .filter((zone) => zone.station)
        .map((zone) => zone.name)
    ).toEqual(['Westgate', 'Eastbury'])
  })

  it('waits less with --fast and drops the buttons with --no-functions', () => {
    const config = villageConfig(
      (name) => name === 'fast' || name === 'no-functions'
    )
    expect(config.timetable.dwell_max_s).toBe(10)
    expect(config.train.functions).toEqual([])
  })

  it('has the lights alone, as the real train does, unless asked for more', () => {
    expect(villageConfig(() => false).train.functions).toEqual([
      { number: 0, label: 'Lights', momentary: false, lights: true },
    ])
    const extra = villageConfig((name) => name === 'extra-buttons')
    expect(extra.train.functions.map((button) => button.label)).toEqual([
      'Lights',
      'Bell',
      'Whistle',
    ])
    expect(schemaErrors('TrainConfig', extra)).toBeNull()
  })

  it('starts every evening', () => {
    const { schedule } = villageConfig(() => false)
    expect(schedule.enabled).toBe(true)
    expect(schedule.days).toHaveLength(7)
    expect(
      schedule.days.every((day) => day.enabled && day.start === '17:00')
    ).toBe(true)
  })
})
