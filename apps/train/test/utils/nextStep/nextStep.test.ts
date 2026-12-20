import { describe, expect, it } from 'vitest'

import nextStep, { WIZARD_STEPS } from '../../../src/utils/nextStep'

describe('nextStep', () => {
  it('goes through the steps in order', () => {
    expect(WIZARD_STEPS.map(nextStep)).toEqual([
      'track',
      'lap',
      'stops',
      'times',
      'done',
      null,
    ])
  })
})
