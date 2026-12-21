/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { slot } from '../../../../common/test/fixtures'
import isLocoSlot from '../../../src/utils/isLocoSlot'

describe('isLocoSlot', () => {
  it('accepts slots in use with an address', () => {
    expect(isLocoSlot(slot())).toBe(true)
  })
  it('rejects free slots and address 0', () => {
    expect(
      isLocoSlot(slot({ status: { ...slot().status, activity: 'free' } }))
    ).toBe(false)
    expect(isLocoSlot(slot({ address: 0 }))).toBe(false)
  })
})
