import { describe, expect, it } from 'vitest'

import { trainConfig } from '../../../../common/test/fixtures'
import packedUp from '../../../src/utils/packedUp'

describe('packedUp', () => {
  it('turns the daily show off and keeps the rest', () => {
    const config = trainConfig()
    const packed = packedUp(config)
    expect(packed.schedule.enabled).toBe(false)
    expect({ ...packed, schedule: config.schedule }).toEqual(config)
  })
})
