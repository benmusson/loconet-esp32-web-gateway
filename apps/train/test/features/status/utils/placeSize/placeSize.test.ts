/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import placeSize from '../../../../../src/features/status/utils/placeSize'

describe('placeSize', () => {
  it('keeps names large and steps down for sentences', () => {
    expect(placeSize('Westbury')).toBe('display')
    expect(placeSize('Track power is off')).toBe('title1')
    expect(placeSize("We can't find the train")).toBe('title2')
  })
})
