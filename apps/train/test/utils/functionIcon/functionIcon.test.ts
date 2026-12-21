/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import functionIcon from '../../../src/utils/functionIcon'

describe('functionIcon', () => {
  it('picks icons from words in the label', () => {
    expect(functionIcon('Lights')).toBe('lightbulb')
    expect(functionIcon('Bell')).toBe('bell')
    expect(functionIcon('Steam whistle')).toBe('megaphone')
    expect(functionIcon('Smoke')).toBe('cloud')
  })
  it('falls back to sparkles', () => {
    expect(functionIcon('F7')).toBe('sparkles')
  })
})
