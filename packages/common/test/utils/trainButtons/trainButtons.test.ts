/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import trainButtons from '../../../src/utils/trainButtons'
import { trainConfig } from '../../fixtures'

const bell = { number: 1, label: 'Bell', momentary: true, lights: false }
const lamps = { number: 4, label: 'Lamps', momentary: false, lights: true }

describe('trainButtons', () => {
  it('lists the train’s buttons with the lights first', () => {
    const config = trainConfig()
    config.train.functions = [bell, lamps]
    expect(trainButtons(config)).toEqual([lamps, bell])
  })
  it('lists the buttons as they are without a lights button', () => {
    const config = trainConfig()
    config.train.functions = [bell]
    expect(trainButtons(config)).toEqual([bell])
  })
})
