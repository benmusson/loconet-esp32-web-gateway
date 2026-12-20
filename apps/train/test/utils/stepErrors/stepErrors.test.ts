import { describe, expect, it } from 'vitest'

import { trainConfig } from '../../../../common/test/fixtures'
import stepErrors from '../../../src/utils/stepErrors'

describe('stepErrors', () => {
  const config = trainConfig({ cruise_speed: 120, speed_limit: 60 })
  config.zones[0] = { ...config.zones[0], name: '' }

  it('checks only names and sensors on the zones step', () => {
    expect(stepErrors('zones', config)).toEqual({
      'zones.0.name': 'Enter a name.',
    })
  })
  it('lets the stations step through', () => {
    expect(stepErrors('stations', config)).toEqual({})
  })
  it('checks everything before the test lap saves', () => {
    expect(Object.keys(stepErrors('test', config))).toEqual([
      'zones.0.name',
      'cruise_speed',
    ])
  })
})
