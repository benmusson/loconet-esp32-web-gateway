/* SPDX-License-Identifier: GPL-3.0-or-later */
import { slot } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import isLocoSlot from '../../../../../src/features/throttles/utils/isLocoSlot'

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
