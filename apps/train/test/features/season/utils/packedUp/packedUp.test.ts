/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import packedUp from '../../../../../src/features/season/utils/packedUp'

describe('packedUp', () => {
  it('turns the opening hours off and keeps the rest', () => {
    const config = trainConfig()
    const packed = packedUp(config)
    expect(packed.hours.enabled).toBe(false)
    expect({ ...packed, hours: config.hours }).toEqual(config)
  })
})
