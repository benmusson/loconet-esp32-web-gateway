/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import humanize from '../../../src/utils/humanize'

describe('humanize', () => {
  it('turns snake_case codes into words', () => {
    expect(humanize('pending_verify')).toBe('pending verify')
  })
})
