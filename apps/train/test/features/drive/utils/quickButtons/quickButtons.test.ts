/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import quickButtons from '../../../../../src/features/drive/utils/quickButtons'

describe('quickButtons', () => {
  it('keeps the bell and the lights at hand', () => {
    const config = trainConfig({
      lights_function: 0,
      functions: [
        { number: 2, label: 'Whistle', momentary: true },
        { number: 1, label: 'Bell', momentary: true },
      ],
    })
    expect(quickButtons(config).map((button) => button.label)).toEqual([
      'Lights',
      'Bell',
    ])
  })
  it('leaves out what the train does not have', () => {
    const config = trainConfig({ lights_function: null, functions: [] })
    expect(quickButtons(config)).toEqual([])
  })
})
