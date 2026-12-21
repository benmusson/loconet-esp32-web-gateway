/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import followTarget from '../../../../../src/features/village/utils/followTarget'

describe('followTarget', () => {
  it('starts on the target when nothing is drawn yet', () => {
    expect(
      followTarget({ shown: null, target: 0.3, direction: 'forward' }, 0.4, 0)
    ).toBe(0.4)
  })
  it('catches up with a target ahead within a second', () => {
    const start = { shown: 0.1, target: 0.2, direction: 'forward' } as const
    expect(followTarget(start, 0.2, 0)).toBeCloseTo(0.1)
    const soon = followTarget(start, 0.2, 200)
    expect(soon).toBeGreaterThan(0.15)
    expect(soon).toBeLessThan(0.2)
    expect(followTarget(start, 0.2, 1_000)).toBeCloseTo(0.2, 2)
  })
  it('holds still until a target slightly behind passes it', () => {
    const start = { shown: 0.5, target: 0.48, direction: 'forward' } as const
    expect(followTarget(start, 0.49, 100)).toBe(0.5)
    expect(followTarget(start, 0.51, 300)).toBe(0.51)
  })
  it('jumps to a target far away', () => {
    expect(
      followTarget({ shown: 0.1, target: 0.6, direction: 'forward' }, 0.6, 0)
    ).toBe(0.6)
  })
  it('catches up backwards round the loop in reverse', () => {
    const start = { shown: 0.2, target: 0.1, direction: 'reverse' } as const
    const soon = followTarget(start, 0.1, 200)
    expect(soon).toBeLessThan(0.15)
    expect(soon).toBeGreaterThan(0.1)
    expect(
      followTarget(
        { shown: 0.5, target: 0.52, direction: 'reverse' },
        0.52,
        100
      )
    ).toBe(0.5)
  })
})
