/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import routeFromHash from '../../../src/utils/routeFromHash'

const routes = ['home', 'monitor'] as const

describe('routeFromHash', () => {
  it('reads the route from the hash', () => {
    expect(routeFromHash('#/monitor', routes, 'home')).toBe('monitor')
    expect(routeFromHash('#monitor', routes, 'home')).toBe('monitor')
  })
  it('ignores anything after the route name', () => {
    expect(routeFromHash('#/monitor/7?x=1', routes, 'home')).toBe('monitor')
  })
  it('falls back for empty and unknown hashes', () => {
    expect(routeFromHash('', routes, 'home')).toBe('home')
    expect(routeFromHash('#/nowhere', routes, 'home')).toBe('home')
  })
})
