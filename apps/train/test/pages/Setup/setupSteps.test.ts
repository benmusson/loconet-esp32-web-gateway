/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import { SETUP_STEPS } from '../../../src/pages/Setup/setupSteps'

const leaving = {
  learned: [],
  lapDone: false,
  settingsSaved: true,
  browserZone: 'Europe/London',
}

describe('SETUP_STEPS', () => {
  it('saves on the schedule and starts the train when done', () => {
    expect(SETUP_STEPS.schedule.forward).toBe('save')
    expect(SETUP_STEPS.done.forward).toBe('start')
    expect(SETUP_STEPS.welcome.back).toBe('skip')
  })
  it('keeps the places when the lap was skipped', () => {
    const config = trainConfig()
    expect(SETUP_STEPS.lap.leave?.(config, leaving)).toBe(config)
  })
  it('takes the browser time zone only before the first save', () => {
    const config = trainConfig()
    expect(SETUP_STEPS.stops.leave?.(config, leaving)).toBe(config)
    const fresh = SETUP_STEPS.stops.leave?.(config, {
      ...leaving,
      settingsSaved: false,
    })
    expect(fresh?.schedule.time_zone).not.toBe(config.schedule.time_zone)
  })
})
