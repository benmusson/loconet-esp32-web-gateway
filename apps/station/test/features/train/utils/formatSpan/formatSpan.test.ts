/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import formatSpan from '../../../../../src/features/train/utils/formatSpan'

describe('formatSpan', () => {
  it('shows tenths under 10 seconds', () => {
    expect(formatSpan(4_230)).toBe('4.2 s')
  })
  it('shows whole seconds under a minute', () => {
    expect(formatSpan(42_400)).toBe('42 s')
  })
  it('shows minutes and seconds from a minute', () => {
    expect(formatSpan(185_000)).toBe('3 min 5 s')
  })
})
