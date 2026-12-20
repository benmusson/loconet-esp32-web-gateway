import { describe, expect, it } from 'vitest'

import { trainConfig } from '../../../../common/test/fixtures'
import trainButtons from '../../../src/utils/trainButtons'

describe('trainButtons', () => {
  it('puts a Lights toggle first', () => {
    expect(trainButtons(trainConfig())).toEqual([
      { number: 0, label: 'Lights', momentary: false },
      { number: 1, label: 'Bell', momentary: true },
    ])
  })
  it('leaves out a button that repeats the lights function', () => {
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
