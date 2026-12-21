/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import snapPoint, { snapIndex } from '../../../src/utils/snapPoint'

describe('snapPoint', () => {
  it('writes a height as whole pixels', () => {
    expect(snapPoint(148.4)).toBe('148px')
  })
  it('finds which detent Vaul settled on', () => {
    const points = ['148px', '420px', '780px']
    expect(snapIndex(points, '420px')).toBe(1)
    expect(snapIndex(points, null)).toBe(0)
    expect(snapIndex(points, 0.5)).toBe(0)
  })
})
