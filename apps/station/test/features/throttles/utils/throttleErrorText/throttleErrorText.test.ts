/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import throttleErrorText from '../../../../../src/features/throttles/utils/throttleErrorText'

describe('throttleErrorText', () => {
  it('explains each error', () => {
    expect(throttleErrorText('in_use')).toBe(
      'Another throttle is driving this loco.'
    )
    expect(throttleErrorText('no_free_slot')).toMatch(/no free slot/)
  })
  it('has a general sentence for no error', () => {
    expect(throttleErrorText(null)).toBe('The loco could not be acquired.')
  })
})
