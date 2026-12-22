/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import townLocation, {
  townName,
} from '../../../../../src/features/lights/utils/townLocation'

const town = {
  id: 1,
  name: 'Bath',
  latitude: 51.37795,
  longitude: -2.35907,
  admin1: 'England',
  country: 'United Kingdom',
}

describe('townLocation', () => {
  it('keeps hundredths of a degree', () => {
    expect(townLocation(town)).toEqual({
      name: 'Bath, England, United Kingdom',
      latitude: 5138,
      longitude: -236,
    })
  })
  it('leaves out a region with the town’s own name', () => {
    expect(townName({ ...town, name: 'Singapore', admin1: 'Singapore' })).toBe(
      'Singapore, United Kingdom'
    )
  })
})
