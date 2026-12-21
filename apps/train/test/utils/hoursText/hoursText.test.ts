/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import hoursText, {
  hoursNowText,
  nextShowText,
  opensText,
} from '../../../src/utils/hoursText'

const { hours } = trainConfig()

describe('hoursText', () => {
  it('gives the opening hours', () => {
    expect(hoursText(hours, 'en-US')).toBe('Open 5:00 pm to 9:00 pm')
    expect(hoursText({ ...hours, enabled: false })).toBe('No opening hours')
  })
  it('says when it opens, today or tomorrow', () => {
    expect(opensText(hours, '09:00', 'en-GB')).toBe('Opens 17:00')
    expect(opensText(hours, '22:00', 'en-GB')).toBe('Opens tomorrow at 17:00')
    expect(opensText(hours, null, 'en-US')).toBe('Opens 5:00 pm')
  })
  it('gives what matters now', () => {
    expect(hoursNowText(hours, true, '18:00', 'en-GB')).toBe('Closes 21:00')
    expect(hoursNowText(hours, false, '10:00', 'en-GB')).toBe('Opens 17:00')
    expect(hoursNowText({ ...hours, enabled: false }, false, null)).toBeNull()
  })
  it('says when the next show starts', () => {
    expect(nextShowText(hours, '09:00', 'en-US')).toBe('Next show 5:00 pm')
    expect(nextShowText(hours, '22:00', 'en-US')).toBe(
      'Next show tomorrow at 5:00 pm'
    )
  })
})
