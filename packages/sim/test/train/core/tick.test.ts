/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import { trainStatus, trainTick } from '../../../src/train/core/index.ts'
import { trainAt } from './trainAt.ts'

const link = { held: false, acquiring: false, failed: false, power_off: false }
const START = 17 * 60
const DAY = 24 * 60
const TUESDAY = 1
const SUNDAY = 6
const on = (day: number, hours: number, minutes = 0) =>
  day * DAY + hours * 60 + minutes

describe('trainTick schedule', () => {
  it('learns the schedule on the first tick without starting', () => {
    const train = trainAt(2)
    trainTick(train, 100, START + 5, link)
    expect(train).toMatchObject({ mode: 'manual', schedule_active: true })
  })

  it('starts at the start time and finishes at the stop time', () => {
    const train = trainAt(2)
    trainTick(train, 100, START - 1, link)
    trainTick(train, 200, START, link)
    expect(train).toMatchObject({ mode: 'timetable', state: 'starting' })
    trainTick(train, 300, 21 * 60, link)
    expect(train).toMatchObject({ mode: 'manual', state: 'stopped' })
  })

  it('ignores the schedule when it is off', () => {
    const train = trainAt(2)
    train.config.schedule.enabled = false
    trainTick(train, 100, START - 1, link)
    trainTick(train, 200, START, link)
    expect(train.mode).toBe('manual')
    expect(train.schedule_known).toBe(false)
  })

  it('stays still on a disabled day', () => {
    const train = trainAt(2)
    train.config.schedule.days[TUESDAY].enabled = false
    trainTick(train, 100, on(TUESDAY, 16, 59), link)
    trainTick(train, 200, on(TUESDAY, 17), link)
    expect(train).toMatchObject({ mode: 'manual', schedule_active: false })
    expect(trainStatus(train, 200).schedule).toEqual({
      enabled: true,
      active: false,
      starts: { day: 'wednesday', time: '17:00' },
      stops: null,
    })
  })

  it('runs from Sunday night into Monday', () => {
    const train = trainAt(2)
    train.config.schedule.days[SUNDAY] = {
      enabled: true,
      start: '22:00',
      stop: '01:30',
    }
    trainTick(train, 100, on(SUNDAY, 21, 59), link)
    trainTick(train, 200, on(SUNDAY, 22), link)
    expect(train.mode).toBe('timetable')
    trainTick(train, 300, on(0, 1), link)
    expect(trainStatus(train, 300)).toMatchObject({
      day: 'monday',
      time: '01:00',
      schedule: { active: true, stops: '01:30', starts: null },
    })
    trainTick(train, 400, on(0, 1, 30), link)
    expect(train).toMatchObject({ mode: 'manual', schedule_active: false })
  })
})
