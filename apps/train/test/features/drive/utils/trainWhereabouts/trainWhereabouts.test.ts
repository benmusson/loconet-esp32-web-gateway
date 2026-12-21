/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import trainWhereabouts from '../../../../../src/features/drive/utils/trainWhereabouts'

describe('trainWhereabouts', () => {
  const config = trainConfig()
  it('says where a standing train is', () => {
    expect(trainWhereabouts(train({ zone: 2, next_zone: 3 }), config)).toBe(
      'At Eastgate'
    )
  })
  it('says where a moving train is heading', () => {
    expect(
      trainWhereabouts(train({ zone: 2, next_zone: 3, speed: 30 }), config)
    ).toBe('Heading to Bridge')
  })
  it('says when the train has not been found', () => {
    expect(trainWhereabouts(train({ zone: null }), config)).toBe(
      'Not found on the track yet'
    )
  })
})
