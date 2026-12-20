import { describe, expect, it } from 'vitest'
import directionLabel from '../../../src/utils/directionLabel'

describe('directionLabel', () => {
  it('labels both directions', () => {
    expect(directionLabel('forward')).toBe('Forward')
    expect(directionLabel('reverse')).toBe('Reverse')
  })
})
