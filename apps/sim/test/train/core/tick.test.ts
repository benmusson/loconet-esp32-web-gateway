/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import { trainTick } from '../../../src/train/core/index.ts'
import { trainAt } from './trainAt.ts'

const link = { held: false, acquiring: false, failed: false, power_off: false }
const OPEN = 17 * 60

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
})
