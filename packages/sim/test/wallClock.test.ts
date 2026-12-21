/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import { createWallClock } from '../src/wallClock.ts'

const SYSTEM = Date.UTC(2026, 11, 20, 12)

describe('createWallClock', () => {
  it('is set by network time when online', () => {
    const clock = createWallClock(true, () => SYSTEM)
    expect(clock.source()).toBe('network')
    expect(clock.date()?.getTime()).toBe(SYSTEM)
    expect(clock.settings()).toEqual({ network: true, server: 'pool.ntp.org' })
  })

  it('stays unset offline until set by hand', () => {
    let system = SYSTEM
    const clock = createWallClock(false, () => system)
    expect(clock.source()).toBe('unset')
    expect(clock.date()).toBeNull()
    clock.set(SYSTEM + 60_000)
    system += 1000
    expect(clock.source()).toBe('manual')
    expect(clock.date()?.getTime()).toBe(SYSTEM + 61_000)
    clock.configure({ network: true, server: 'time.example.org' })
    expect(clock.source()).toBe('manual')
  })

  it('goes back to network time when it is turned on', () => {
    const clock = createWallClock(true, () => SYSTEM)
    clock.set(SYSTEM - 3_600_000)
    clock.configure({ network: false, server: 'pool.ntp.org' })
    expect(clock.source()).toBe('manual')
    clock.configure({ network: true, server: 'pool.ntp.org' })
    expect(clock.date()?.getTime()).toBe(SYSTEM)
  })
})
