/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import numberedZones from '../../../src/utils/numberedZones'

describe('numberedZones', () => {
  it('numbers zones from 1 in order', () => {
    const zones = trainConfig().zones.slice(0, 2)
    expect(numberedZones(zones)).toEqual([
      { zone: zones[0], number: 1 },
      { zone: zones[1], number: 2 },
    ])
  })
})
