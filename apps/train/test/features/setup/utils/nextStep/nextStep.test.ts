/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import nextStep, {
  WIZARD_STEPS,
} from '../../../../../src/features/setup/utils/nextStep'

describe('nextStep', () => {
  it('goes through the steps in order', () => {
    expect(WIZARD_STEPS.map(nextStep)).toEqual([
      'track',
      'lap',
      'stops',
      'schedule',
      'done',
      null,
    ])
  })
})
