/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import toggleChance from '../../../../../src/features/settings/utils/toggleChance'

const { timetable } = trainConfig()

describe('toggleChance', () => {
  it('sets a chance to 0 when switched off', () => {
    expect(toggleChance(timetable, 'reverse_percent', false)).toEqual({
      ...timetable,
      reverse_percent: 0,
    })
  })
  it('uses the usual chance when switched on from 0', () => {
    const off = { ...timetable, pace_percent: 0 }
    expect(toggleChance(off, 'pace_percent', true).pace_percent).toBe(50)
  })
  it('keeps a chance already set', () => {
    expect(
      toggleChance(timetable, 'extra_laps_percent', true).extra_laps_percent
    ).toBe(25)
  })
})
