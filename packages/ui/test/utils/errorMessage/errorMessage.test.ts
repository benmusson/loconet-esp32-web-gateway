/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import errorMessage from '../../../src/utils/errorMessage'

describe('errorMessage', () => {
  it('uses the message of errors', () => {
    expect(errorMessage(new Error('Queue full'))).toBe('Queue full')
  })
  it('turns other values into text', () => {
    expect(errorMessage('offline')).toBe('offline')
  })
})
