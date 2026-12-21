/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import trainButtons from '../../../src/utils/trainButtons'
import { trainConfig } from '../../fixtures'

describe('trainButtons', () => {
  it('puts a Lights toggle first, then the configured buttons', () => {
    expect(trainButtons(trainConfig())).toEqual([
      { number: 0, label: 'Lights', momentary: false },
      { number: 1, label: 'Bell', momentary: true },
    ])
  })
  it('lists a function once when a button also drives the lights', () => {
    const config = trainConfig({
      lights_function: 1,
      functions: [{ number: 1, label: 'Bell', momentary: true }],
    })
    expect(trainButtons(config)).toEqual([
      { number: 1, label: 'Lights', momentary: false },
    ])
  })
  it('shows no Lights toggle without a lights function', () => {
    expect(trainButtons(trainConfig({ lights_function: null }))).toHaveLength(1)
  })
})
