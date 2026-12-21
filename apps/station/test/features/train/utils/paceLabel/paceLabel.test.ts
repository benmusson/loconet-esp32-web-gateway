/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import paceLabel from '../../../../../src/features/train/utils/paceLabel'

describe('paceLabel', () => {
  it('labels every pace', () => {
    expect(paceLabel('leisurely')).toBe('Leisurely')
    expect(paceLabel('regular')).toBe('Regular')
    expect(paceLabel('express')).toBe('Express')
  })
})
