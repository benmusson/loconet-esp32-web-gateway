/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import { schemaErrors } from '../apiSchemas.ts'
import { type FakeWorld, fakeWorld } from './fakeWorld.ts'

const MINUTE = 60_000
const FLAG_SETS = [
  [],
  ['fresh'],
  ['unknown'],
  ['stalled'],
  ['stall-soon'],
  ['no-functions'],
  ['fast'],
]

function expectValid({ world, events }: FakeWorld) {
  for (const event of events) expect(schemaErrors('Event', event)).toBeNull()
  expect(schemaErrors('TrainStatus', world.status())).toBeNull()
  expect(schemaErrors('TrainSettings', world.settings())).toBeNull()
  expect(schemaErrors('Slot', world.slot())).toBeNull()
  events.length = 0
}

describe('createTrainWorld', () => {
  it.each(FLAG_SETS)('sends only events the API allows with %s', (...flags) => {
    const sim = fakeWorld(flags)
    expectValid(sim)
    sim.world.start()
    for (let minute = 0; minute < 120; minute++) {
      sim.advance(MINUTE, 250)
      expectValid(sim)
    }
    sim.world.finish()
    sim.advance(5 * MINUTE)
    sim.world.drive({ speed: 30, direction: 'reverse', functions: { 1: true } })
    sim.advance(2 * MINUTE)
    sim.clock.power = false
    sim.advance(10_000)
    expect(sim.world.status().state).not.toBe('running')
    sim.clock.power = true
    sim.world.stop()
    sim.advance(10_000)
    expectValid(sim)
  })

  it('learns every section of the layout in two laps', () => {
    const sim = fakeWorld(['fresh', 'fast'])
    expect(sim.world.learn().state).toBe('warming')
    sim.advance(30_000)
    expect(sim.world.learning().state).toBe('measuring')
    sim.advance(2 * MINUTE)
    const learned = sim.world.learning()
    expect(learned.state).toBe('done')
    expect(learned.sections.map(({ address }) => address)).toEqual([
      3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2,
    ])
    expect(
      learned.sections
        .slice(0, -1)
        .every(({ cleared_ms }) => cleared_ms !== null)
    ).toBe(true)
    expect(sim.world.status().state).toBe('stopped')
    expectValid(sim)
    expect(schemaErrors('TrainLearn', learned)).toBeNull()
  })

  it('stops learning when the train is stopped', () => {
    const sim = fakeWorld()
    sim.world.learn()
    sim.advance(10_000)
    sim.world.stop()
    sim.advance(1_000)
    expect(sim.world.learning()).toMatchObject({
      state: 'failed',
      problem: 'stopped',
    })
  })

  it('runs trips between the stations and estimates them', () => {
    const sim = fakeWorld(['fast'])
    sim.world.start()
    sim.advance(10 * MINUTE)
    const status = sim.world.status()
    expect(status.trips).toBeGreaterThan(5)
    expect(status.timetable).toHaveLength(4)
    expect(status.timetable.every((trip) => trip.arrives_in_ms !== null)).toBe(
      true
    )
  })

  it('finds a train it has lost', () => {
    const sim = fakeWorld(['unknown'])
    expect(sim.world.status().zone).toBeNull()
    sim.world.start()
    sim.advance(MINUTE)
    expect(sim.world.status().zone).not.toBeNull()
  })

  it('starts stalled with --stalled', () => {
    const status = fakeWorld(['stalled']).world.status()
    expect(status.state).toBe('stalled')
    expect(status.problem).toBe('stalled')
    expect(status.message).toMatch(/didn't reach/)
  })

  it('stalls soon with --stall-soon', () => {
    const sim = fakeWorld(['stall-soon'])
    sim.world.start()
    sim.advance(10 * MINUTE)
    expect(sim.world.status().problem).toBe('stalled')
  })

  it('stalls when the power goes off', () => {
    const sim = fakeWorld()
    sim.world.start()
    sim.advance(5000)
    sim.clock.power = false
    sim.advance(200)
    expect(sim.world.status()).toMatchObject({
      state: 'stalled',
      problem: 'power_off',
    })
  })

  it('starts at the start time in the zone of the schedule', () => {
    const sim = fakeWorld([], new Date('2026-12-20T21:59:00Z'))
    sim.advance(200)
    expect(sim.world.status()).toMatchObject({
      time: '16:59',
      mode: 'manual',
      schedule: { enabled: true, active: false },
    })
    sim.advance(MINUTE)
    expect(sim.world.status()).toMatchObject({
      time: '17:00',
      day: 'sunday',
      mode: 'timetable',
      schedule: { enabled: true, active: true, stops: '21:00' },
    })
  })

  it('knows no time and keeps the schedule waiting until the clock is set', () => {
    const sim = fakeWorld([], null)
    sim.advance(200)
    expect(sim.world.status()).toMatchObject({
      time: null,
      day: null,
      schedule: { enabled: false, active: false, starts: null, stops: null },
    })
    expectValid(sim)
  })
})
