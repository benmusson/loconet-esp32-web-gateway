/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import storedLocos from '../../../src/utils/storedLocos'

describe('storedLocos', () => {
  it('reads saved addresses', () => {
    expect(storedLocos('[3, 44]')).toEqual([3, 44])
  })
  it('ignores anything else', () => {
    expect(storedLocos(null)).toEqual([])
    expect(storedLocos('nonsense')).toEqual([])
    expect(storedLocos('[3, "x", -1, 2.5]')).toEqual([3])
  })
})
