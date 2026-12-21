/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Event } from '@loconet-web-gateway/api'

import { createTrainWorld, type TrainWorld } from '../../src/train/world.ts'

/** A simulated train on a fake clock, with every event it sends. */
export interface FakeWorld {
  world: TrainWorld
  events: Event[]
  clock: { ms: number; power: boolean; date: Date | null }
  advance: (ms: number, step?: number) => void
}

const TICK_MS = 100

/**
 * A simulated train on a fake clock that collects its events as the gateway would send them.
 * @param flags The simulator's flags, without dashes.
 * @param date The wall clock time it starts at, or null for a clock that is not set.
 */
export function fakeWorld(
  flags: string[] = [],
  date: Date | null = new Date('2026-12-20T20:00:00Z')
): FakeWorld {
  const clock = { ms: 1000, power: true, date }
  const events: Event[] = []
  const world: TrainWorld = createTrainWorld({
    flags: (name) => flags.includes(name),
    now: () => clock.ms,
    clock: () =>
      clock.date === null ? null : new Date(clock.date.getTime() + clock.ms),
    powered: () => clock.power,
    seed: 12345,
    io: {
      sensor: (address, on) =>
        events.push({
          type: 'sensor',
          sensor: {
            address,
            source: 'switch',
            state: on ? 'on' : 'off',
            updated_ms: clock.ms,
          },
        }),
      drive: () => {
        const throttle = world.throttle()
        if (throttle) events.push({ type: 'throttle', throttle })
        events.push({ type: 'slot', slot: world.slot() })
      },
      throttle: () => {
        const throttle = world.throttle()
        if (throttle) events.push({ type: 'throttle', throttle })
      },
      train: (train) => events.push({ type: 'train', train }),
    },
  })
  const advance = (ms: number, step = TICK_MS) => {
    for (let passed = 0; passed < ms; passed += step) {
      clock.ms += step
      world.tick()
    }
  }
  return { world, events, clock, advance }
}
