/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import {
  drive,
  finish,
  setOff,
  start,
  trainSensor,
  trainTick,
} from '../../../src/train/core/index.ts'
import { trainAt } from './trainAt.ts'

const held = { held: true, acquiring: false, failed: false, power_off: false }

function runningFrom(zone: number) {
  const train = trainAt(zone)
  start(train)
  setOff(train, 0)
  return train
}

describe('commands', () => {
  it('turns the lights on at the start', () => {
    const train = trainAt(2)
    start(train)
    expect(train.functions & 1).toBe(1)
    expect(train.acquire_requested).toBe(true)
  })

  it('finishes at the next station with the lights off', () => {
    const train = runningFrom(2)
    train.direction = 'forward'
    finish(train, true, 0)
    expect(train.plan).toHaveLength(1)
    trainSensor(train, 3, true, 1000)
    expect(train.state).toBe('arriving')
    trainSensor(train, 4, true, 2000)
    trainTick(train, 5000, null, held)
    expect(train).toMatchObject({ state: 'stopped', mode: 'manual', zone: 4 })
    expect(train.functions & 1).toBe(0)
  })

  it('stops at once when not running the timetable', () => {
    const train = trainAt(2)
    finish(train, true, 0)
    expect(train.state).toBe('stopped')
  })

  it('switches to manual mode on a speed but not on functions alone', () => {
    const train = runningFrom(2)
    drive(train, { functions: { 1: true } })
    expect(train.mode).toBe('timetable')
    drive(train, { speed: 10 })
    expect(train).toMatchObject({ mode: 'manual', speed: 10 })
  })

  it('stalls when the next zone is late', () => {
    const train = runningFrom(2)
    trainTick(train, 10 ** 6, null, held)
    expect(train.state).toBe('stalled')
    expect(train.message).toBe('stalled')
  })
})
