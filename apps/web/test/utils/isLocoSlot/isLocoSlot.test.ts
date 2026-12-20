import { describe, expect, it } from 'vitest'
import isLocoSlot from '../../../src/utils/isLocoSlot'
import { slot } from '../../fixtures'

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
