/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import previousStep from '../../../../../src/features/setup/utils/previousStep'

describe('previousStep', () => {
  it('goes back one step and stops at the first', () => {
    expect(previousStep('lap')).toBe('track')
    expect(previousStep('welcome')).toBeNull()
  })
})
