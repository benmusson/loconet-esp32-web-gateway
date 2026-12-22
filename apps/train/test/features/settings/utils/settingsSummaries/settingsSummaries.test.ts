/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import {
  buildingsSummary,
  lightsSummary,
  placesSummary,
  scheduleSummary,
  timetableSummary,
  trainSummary,
} from '../../../../../src/features/settings/utils/settingsSummaries'
import { building, litBuilding } from '../../../village/building'

const config = trainConfig()
const friday = new Date(2026, 11, 25, 12)

describe('settingsSummaries', () => {
  it('sums up the train, its timetable and places', () => {
    expect(trainSummary(config)).toBe('No. 2 · top speed 80')
    expect(timetableSummary(config)).toBe('Waits 15–45 s')
    expect(placesSummary(config)).toMatch(/^\d+ places, 2 stations$/)
  })
  it('gives today’s running times, or Off', () => {
    expect(scheduleSummary(config.schedule, friday)).toMatch(
      /^Today 5:00–9:00\s(pm|PM)$/
    )
    expect(
      scheduleSummary({ ...config.schedule, enabled: false }, friday)
    ).toBe('Off')
  })
  it('counts the buildings and the lit ones, with today’s Dusk', () => {
    const buildings = [building(1), litBuilding(2, 0), litBuilding(3, 7)]
    expect(buildingsSummary(buildings)).toBe('3 buildings')
    expect(lightsSummary(buildings, null)).toBe('2 lit')
    const sky = {
      moment: null,
      sunset: '16:40',
      dusk: '16:12',
      cloud_cover: null,
    }
    expect(lightsSummary(buildings, sky as never)).toMatch(
      /^2 lit · Dusk at 4:12\s(pm|PM)$/
    )
  })
})
