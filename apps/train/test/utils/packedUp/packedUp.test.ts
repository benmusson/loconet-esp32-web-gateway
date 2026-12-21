/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import { trainConfig } from '../../../../common/test/fixtures'
import packedUp from '../../../src/utils/packedUp'

describe('packedUp', () => {
  it('turns the opening hours off and keeps the rest', () => {
    const config = trainConfig()
    const packed = packedUp(config)
    expect(packed.hours.enabled).toBe(false)
    expect({ ...packed, hours: config.hours }).toEqual(config)
  })
})
