/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import settingsView from '../../../../../src/features/settings/utils/settingsView'

describe('settingsView', () => {
  const config = trainConfig()

  it('opens the timetable, the test lap, the clock, a place or a button', () => {
    expect(settingsView(['timetable'], config)).toEqual({ page: 'timetable' })
    expect(settingsView(['lap'], config)).toEqual({ page: 'lap' })
    expect(settingsView(['clock'], config)).toEqual({ page: 'clock' })
    expect(settingsView(['places', '8'], config)).toEqual({
      page: 'place',
      number: 8,
    })
    expect(settingsView(['buttons', '1'], config)).toEqual({
      page: 'button',
      number: 1,
    })
  })
  it('falls back to the first page for anything else', () => {
    expect(settingsView([], config)).toEqual({ page: 'root' })
    expect(settingsView(['places', '9'], config)).toEqual({ page: 'root' })
    expect(settingsView(['places', '0'], config)).toEqual({ page: 'root' })
    expect(settingsView(['buttons', '1.5'], config)).toEqual({ page: 'root' })
    expect(settingsView(['places'], config)).toEqual({ page: 'root' })
    expect(settingsView(['nowhere'], config)).toEqual({ page: 'root' })
    expect(settingsView(['lap', '1'], config)).toEqual({ page: 'root' })
  })
})
