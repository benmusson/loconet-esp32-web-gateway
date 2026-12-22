/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import { createSky } from '../../src/lights/sky.ts'
import { config } from './houses.ts'

const NEW_YORK = { name: 'New York', latitude: 4071, longitude: -7401 }

describe('the sky', () => {
  it('gives the local minute and today’s local sunset', () => {
    const sky = createSky({
      now: () => 5,
      date: () => new Date('2026-12-22T20:00:00Z'),
      timeZone: () => 'EST5EDT,M3.2.0,M11.1.0',
      cloudCover: 70,
    })
    const setup = { ...config([]), location: NEW_YORK }
    const clock = sky(setup)
    expect(clock).toMatchObject({ nowMs: 5, known: true, minute: 15 * 60 })
    expect(Math.abs((clock.sunset ?? 0) - (16 * 60 + 32))).toBeLessThanOrEqual(
      2
    )
    expect(clock.cloudCover).toBeNull()
    setup.moments.dusk.weather = true
    expect(sky(setup).cloudCover).toBe(70)
  })

  it('knows nothing while the clock is unset', () => {
    const sky = createSky({
      now: () => 5,
      date: () => null,
      timeZone: () => 'UTC0',
      cloudCover: 70,
    })
    expect(sky(config([])).known).toBe(false)
  })
})
