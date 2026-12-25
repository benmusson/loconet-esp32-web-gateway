/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import unassignedSections from '../../../../../src/features/settings/utils/unassignedSections'

describe('unassignedSections', () => {
  it('lists the sections no place uses, lowest first', () => {
    const zones = trainConfig().zones
    const used = zones[0].sensor
    expect(unassignedSections([212, used, 9], zones)).toEqual([9, 212])
  })
})
