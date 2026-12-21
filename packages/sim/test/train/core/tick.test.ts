/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import { trainStatus, trainTick } from '../../../src/train/core/index.ts'
import { trainAt } from './trainAt.ts'

const link = { held: false, acquiring: false, failed: false, power_off: false }
const OPEN = 17 * 60
const DAY = 24 * 60
const TUESDAY = 1
const SUNDAY = 6
const on = (day: number, hours: number, minutes = 0) =>
  day * DAY + hours * 60 + minutes

describe('trainTick hours', () => {
  it('learns the hours on the first tick without starting', () => {
    const train = trainAt(2)
    trainTick(train, 100, OPEN + 5, link)
    expect(train).toMatchObject({ mode: 'manual', hours_open: true })
  })

  it('starts at opening time and finishes at closing time', () => {
    const train = trainAt(2)
    trainTick(train, 100, OPEN - 1, link)
    trainTick(train, 200, OPEN, link)
    expect(train).toMatchObject({ mode: 'timetable', state: 'starting' })
    trainTick(train, 300, 21 * 60, link)
    expect(train).toMatchObject({ mode: 'manual', state: 'stopped' })
  })

  it('ignores the hours when they are off', () => {
    const train = trainAt(2)
    train.config.hours.enabled = false
    trainTick(train, 100, OPEN - 1, link)
    trainTick(train, 200, OPEN, link)
    expect(train.mode).toBe('manual')
    expect(train.hours_known).toBe(false)
  })

  it('stays still on a day that is off', () => {
    const train = trainAt(2)
    train.config.hours.days[TUESDAY].enabled = false
    trainTick(train, 100, on(TUESDAY, 16, 59), link)
    trainTick(train, 200, on(TUESDAY, 17), link)
    expect(train).toMatchObject({ mode: 'manual', hours_open: false })
    expect(trainStatus(train, 200).hours).toEqual({
      scheduled: true,
      open: false,
      opens: { day: 'wednesday', time: '17:00' },
      closes: null,
    })
  })

  it('runs from Sunday night into Monday', () => {
    const train = trainAt(2)
    train.config.hours.days[SUNDAY] = {
      enabled: true,
      open: '22:00',
      close: '01:30',
    }
    trainTick(train, 100, on(SUNDAY, 21, 59), link)
    trainTick(train, 200, on(SUNDAY, 22), link)
    expect(train.mode).toBe('timetable')
    trainTick(train, 300, on(0, 1), link)
    expect(trainStatus(train, 300)).toMatchObject({
      day: 'monday',
      time: '01:00',
      hours: { open: true, closes: '01:30', opens: null },
    })
    trainTick(train, 400, on(0, 1, 30), link)
    expect(train).toMatchObject({ mode: 'manual', hours_open: false })
  })
})
