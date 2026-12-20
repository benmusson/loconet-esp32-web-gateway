import { describe, expect, it } from 'vitest'

import chaseFraction from '../../../src/utils/chaseFraction'

describe('chaseFraction', () => {
  it('moves part of the way towards a target ahead', () => {
    const next = chaseFraction(0.1, 0.2, 200)
    expect(next).toBeGreaterThan(0.15)
    expect(next).toBeLessThan(0.2)
  })
  it('wraps past the end of the loop', () => {
    const next = chaseFraction(0.98, 0.02, 1_000)
    expect(next).toBeGreaterThan(0.01)
    expect(next).toBeLessThan(0.02)
  })
  it('holds still for a target slightly behind', () => {
    expect(chaseFraction(0.5, 0.48, 100)).toBe(0.5)
  })
  it('jumps to a target far away', () => {
    expect(chaseFraction(0.1, 0.6, 16)).toBe(0.6)
  })
  it('stays put on the target', () => {
    expect(chaseFraction(0.3, 0.3, 16)).toBe(0.3)
  })
  it('moves backwards round the loop in reverse', () => {
    const next = chaseFraction(0.2, 0.1, 200, 'reverse')
    expect(next).toBeLessThan(0.15)
    expect(next).toBeGreaterThan(0.1)
    expect(chaseFraction(0.5, 0.52, 100, 'reverse')).toBe(0.5)
  })
  it('wraps past the start of the loop in reverse', () => {
    const next = chaseFraction(0.02, 0.98, 1_000, 'reverse')
    expect(next).toBeGreaterThan(0.98)
    expect(next).toBeLessThan(0.99)
  })
})
