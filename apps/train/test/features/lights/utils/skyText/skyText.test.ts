/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import skyText from '../../../../../src/features/lights/utils/skyText'

const sky = {
  moment: null,
  sunset: '16:32',
  dusk: '16:12',
  cloud_cover: null,
}

describe('skyText', () => {
  it('says when Dusk starts today', () => {
    expect(skyText(sky, true)).toMatch(/^Dusk starts at 4:12\sPM today\.$/)
  })
  it('adds the cloud cover when the weather was read', () => {
    expect(skyText({ ...sky, cloud_cover: 80 }, true)).toMatch(
      /Cloud cover 80%\.$/
    )
  })
  it('names the moment that is on', () => {
    expect(skyText({ ...sky, moment: 'house_party' }, true)).toBe(
      'A house party is on now.'
    )
  })
  it('asks for the town first', () => {
    expect(skyText(sky, false)).toBe(
      'Set the village’s town so Dusk knows when the sun sets.'
    )
  })
  it('gives the sunset while Dusk is disabled', () => {
    expect(skyText({ ...sky, dusk: null }, true)).toMatch(/^Sunset is at 4:32/)
  })
})
