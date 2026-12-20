import { describe, expect, it } from 'vitest'

import previousStep from '../../../src/utils/previousStep'

describe('previousStep', () => {
  it('goes back one step and stops at the first', () => {
    expect(previousStep('test')).toBe('stations')
    expect(previousStep('zones')).toBeNull()
  })
})
