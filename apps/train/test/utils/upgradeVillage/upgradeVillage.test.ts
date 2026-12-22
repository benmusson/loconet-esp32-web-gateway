/* SPDX-License-Identifier: GPL-3.0-or-later */
import { DEFAULT_TRACK } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import upgradeVillage from '../../../src/utils/upgradeVillage'

const track = {
  ...DEFAULT_TRACK,
  zones: [{ sensor: 3, start: 250 }],
}

describe('upgradeVillage', () => {
  it('gives a layout from before the track the default loop', () => {
    expect(upgradeVillage({ buildings: [] })).toEqual({
      buildings: [],
      track: DEFAULT_TRACK,
    })
  })
  it('keeps a layout with its own track', () => {
    expect(upgradeVillage({ buildings: [], track })).toEqual({
      buildings: [],
      track,
    })
  })
  it('refuses what is not a layout', () => {
    expect(upgradeVillage(null)).toBeNull()
    expect(upgradeVillage({ buildings: 3 })).toBeNull()
    expect(upgradeVillage({ buildings: [], track: { start: {} } })).toBeNull()
  })
})
