/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import holdHint from '../../../../../src/features/drive/utils/holdHint'

describe('holdHint', () => {
  it('says what holding does', () => {
    expect(holdHint('Bell')).toBe('Hold to ring')
    expect(holdHint('Whistle')).toBe('Hold to blow')
    expect(holdHint('Coupler')).toBe('Hold')
  })
})
