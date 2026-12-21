/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import timeZoneChoices from '../../../src/utils/timeZoneChoices'

describe('timeZoneChoices', () => {
  it('lists the common regions', () => {
    expect(timeZoneChoices('UTC0')).toContainEqual({
      value: 'CST6CDT,M3.2.0,M11.1.0',
      label: 'US Central',
    })
  })
  it('keeps a saved time zone that is not in the list', () => {
    expect(timeZoneChoices('WET0WEST,M3.5.0/1,M10.5.0').at(-1)).toEqual({
      value: 'WET0WEST,M3.5.0/1,M10.5.0',
      label: 'Other (WET0WEST,M3.5.0/1,M10.5.0)',
    })
  })
})
