/* SPDX-License-Identifier: GPL-3.0-or-later */
import { DEFAULT_TRACK, LightsConfig } from '@loconet-web-gateway/api'
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'

import backupFile, {
  BACKUP_KIND,
} from '../../../../../src/features/backup/utils/backupFile'
import readBackup from '../../../../../src/features/backup/utils/readBackup'

describe('readBackup', () => {
  it('reads back a backup', () => {
    const config = trainConfig()
    const lights = Value.Create(LightsConfig)
    const village = {
      buildings: [],
      track: DEFAULT_TRACK,
      scenery: [],
      scenery_saved: true,
    }
    const { text } = backupFile(
      { config, village, lights },
      new Date('2026-01-05T12:00:00Z')
    )
    expect(readBackup(text)).toEqual({
      config,
      village,
      lights,
      saved: '2026-01-05',
      error: null,
    })
  })
  it('reads a version 5 backup whose village has no track', () => {
    const config = trainConfig()
    const lights = Value.Create(LightsConfig)
    const text = JSON.stringify({
      kind: BACKUP_KIND,
      version: 5,
      saved: '2026-12-21',
      config,
      village: { buildings: [] },
      lights,
    })
    expect(readBackup(text)).toEqual({
      config,
      village: {
        buildings: [],
        track: DEFAULT_TRACK,
        scenery: [],
        scenery_saved: false,
      },
      lights,
      saved: '2026-12-21',
      error: null,
    })
  })
  it('reads a version 2 backup that has guest mode', () => {
    const config = trainConfig()
    const text = JSON.stringify({
      kind: BACKUP_KIND,
      version: 2,
      saved: '2025-12-30',
      config: { ...config, guest_mode: true },
    })
    expect(readBackup(text)).toEqual({
      config,
      village: null,
      lights: null,
      saved: '2025-12-30',
      error: null,
    })
  })
  it('reads a version 4 backup that has hours', () => {
    const config = trainConfig()
    const { schedule, ...rest } = config
    const days = schedule.days.map(({ enabled, start, stop }) => ({
      enabled,
      open: start,
      close: stop,
    }))
    const text = JSON.stringify({
      kind: BACKUP_KIND,
      version: 4,
      saved: '2026-12-01',
      config: { ...rest, hours: { ...schedule, days } },
    })
    expect(readBackup(text)).toEqual({
      config,
      village: null,
      lights: null,
      saved: '2026-12-01',
      error: null,
    })
  })
  it('brings a version 3 backup up to date', () => {
    const config = trainConfig()
    const { train, schedule, ...rest } = config
    const version3 = {
      ...rest,
      address: train.address,
      speed_limit: train.speed_limit,
      lights_function: 0,
      functions: train.functions.map(({ lights: _, ...button }) => button),
      hours: {
        enabled: schedule.enabled,
        open: '17:00',
        close: '21:00',
        time_zone: schedule.time_zone,
      },
    }
    const text = JSON.stringify({
      kind: BACKUP_KIND,
      version: 3,
      saved: '2025-12-30',
      config: version3,
    })
    expect(readBackup(text)).toEqual({
      config,
      village: null,
      lights: null,
      saved: '2025-12-30',
      error: null,
    })
  })
  it('brings a backup from before the timetable up to date', () => {
    const { timetable: _, schedule, zones, train, ...rest } = trainConfig()
    const earlier = {
      ...rest,
      address: train.address,
      speed_limit: train.speed_limit,
      lights_function: 0,
      functions: train.functions.map(({ lights: __, ...button }) => button),
      cruise_speed: 40,
      guest_mode: false,
      zones: zones.map((zone) => ({ ...zone, dwell_s: 20 })),
      schedule: {
        enabled: true,
        start: '17:00',
        end: '21:00',
        time_zone: schedule.time_zone,
      },
    }
    const text = JSON.stringify({ kind: BACKUP_KIND, config: earlier })
    const { config } = readBackup(text)
    expect(config?.schedule).toEqual(schedule)
    expect(config?.zones).toEqual(zones)
    expect(config?.train).toEqual(train)
    expect(config?.timetable.regular_speed).toBe(40)
    expect(config).not.toHaveProperty('guest_mode')
  })
  it('rejects files that are not JSON', () => {
    expect(readBackup('hello').error).toBe(
      'This file is not a settings backup.'
    )
  })
  it('rejects other JSON files', () => {
    expect(readBackup('{"zones": []}').error).toBe(
      'This file is not a Christmas Train settings backup.'
    )
  })
  it('rejects backups with settings that do not validate', () => {
    const config = trainConfig()
    config.train.speed_limit = 30
    const { text } = backupFile(
      { config, village: null, lights: null },
      new Date()
    )
    expect(readBackup(text).error).toBe(
      'This backup has settings the train cannot use.'
    )
  })
})
