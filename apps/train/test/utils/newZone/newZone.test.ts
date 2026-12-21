/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import { trainConfig } from '../../../../common/test/fixtures'
import newZone from '../../../src/utils/newZone'

describe('newZone', () => {
  it('follows on from the last zone', () => {
    expect(newZone(trainConfig().zones.slice(0, 2))).toEqual({
      name: 'Zone 3',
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
})
