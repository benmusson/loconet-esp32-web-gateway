import { describe, expect, it } from 'vitest'

import { trainConfig } from '../../../../common/test/fixtures'
import isSameConfig from '../../../src/utils/isSameConfig'

describe('isSameConfig', () => {
  it('is true for equal settings and false after a change', () => {
    expect(isSameConfig(trainConfig(), trainConfig())).toBe(true)
    expect(isSameConfig(trainConfig(), trainConfig({ cruise_speed: 41 }))).toBe(
      false
    )
  })
})
