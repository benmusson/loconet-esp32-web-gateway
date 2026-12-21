/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import directionLabel from '../../../../../src/features/train/utils/directionLabel'

describe('directionLabel', () => {
  it('labels both directions', () => {
    expect(directionLabel('forward')).toBe('Forward')
    expect(directionLabel('reverse')).toBe('Reverse')
  })
})
