/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import lightsFunction from '../../../src/utils/lightsFunction'
import { trainConfig } from '../../fixtures'

describe('lightsFunction', () => {
  it('finds the function that is the lights', () => {
    expect(lightsFunction(trainConfig().train)).toBe(0)
  })
  it('is null when no function is the lights', () => {
    const { train } = trainConfig()
    expect(
      lightsFunction({
        functions: train.functions.filter((button) => !button.lights),
      })
    ).toBeNull()
  })
})
