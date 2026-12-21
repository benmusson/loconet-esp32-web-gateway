/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import routeMotion from '../../../../../src/features/shell/utils/routeMotion'

describe('routeMotion', () => {
  it('presents pages over home and dismisses them back to it', () => {
    expect(routeMotion(['home'], ['settings'])).toBe('present')
    expect(routeMotion(['settings', 'lap'], ['home'])).toBe('dismiss')
  })
  it('pushes details in and pops them back', () => {
    expect(routeMotion(['settings'], ['settings', 'places', '1'])).toBe('push')
    expect(routeMotion(['settings', 'places', '1'], ['settings'])).toBe('pop')
  })
  it('swaps without motion between siblings and other pages', () => {
    expect(
      routeMotion(['settings', 'places', '1'], ['settings', 'places', '2'])
    ).toBeNull()
    expect(routeMotion(['settings'], ['setup'])).toBeNull()
  })
})
