/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import newZone from '../../../../../src/features/settings/utils/newZone'

describe('newZone', () => {
  it('follows on from the last zone', () => {
    expect(newZone(trainConfig().zones.slice(0, 2))).toEqual({
      name: 'Place 3',
      sensor: 3,
      station: false,
      approach_speed: 15,
      stop_delay_s: 2,
      timeout_s: 30,
    })
  })
  it('starts at sensor 1 for the first zone', () => {
    expect(newZone([]).sensor).toBe(1)
  })
  it('uses a section it is given and names the zone after it', () => {
    expect(newZone([], 12)).toMatchObject({ name: 'Section 12', sensor: 12 })
  })
})
