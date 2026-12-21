/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { trainConfig } from '../../../../common/test/fixtures'
import trainButtons from '../../../src/utils/trainButtons'

describe('trainButtons', () => {
  it('puts the lights first, then the configured buttons', () => {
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
    expect(trainButtons(config).map((button) => button.number)).toEqual([1])
  })
  it('has no buttons before the settings have loaded', () => {
    expect(trainButtons(null)).toEqual([])
  })
})
