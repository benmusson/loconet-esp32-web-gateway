/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import oppositeDirection from '../../../../../src/features/palette/utils/oppositeDirection'

describe('oppositeDirection', () => {
  it('turns the train round', () => {
    expect(oppositeDirection('forward')).toBe('reverse')
    expect(oppositeDirection('reverse')).toBe('forward')
  })
})
