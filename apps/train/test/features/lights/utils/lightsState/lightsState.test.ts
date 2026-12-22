/* SPDX-License-Identifier: GPL-3.0-or-later */
import { lights } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import lightsState from '../../../../../src/features/lights/utils/lightsState'

describe('lightsState', () => {
  it('says whether the board is off, connected or not', () => {
    expect(lightsState(false, lights())).toBe('Off')
    expect(lightsState(true, lights())).toBe('Connected')
    expect(lightsState(true, lights({ connected: false }))).toBe(
      'Not connected'
    )
    expect(lightsState(true, null)).toBe('Not connected')
  })
})
