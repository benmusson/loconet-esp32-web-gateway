/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import countdownFace from '../../../../../src/features/status/utils/countdownFace'

describe('countdownFace', () => {
  it('shows seconds under a minute', () => {
    expect(countdownFace(45)).toBe('45')
  })
  it('shows minutes and seconds from a minute up', () => {
    expect(countdownFace(65)).toBe('1:05')
  })
})
