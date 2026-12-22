/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'
import buildingsOnTrack from '../../../../../src/features/village/utils/buildingsOnTrack'

const building = (id: number, x: number, y: number) => ({
  id,
  style: 'cottage' as const,
  x,
  y,
  name: '',
  mirror: false,
  lights: null,
})

describe('buildingsOnTrack', () => {
  it('finds the buildings standing on the track', () => {
    const onRails = building(2, 400, 178)
    expect(
      buildingsOnTrack(
        [building(1, 400, 130), onRails, building(3, 129, 79)],
        DEFAULT_TRACK_GEOMETRY
      )
    ).toEqual([onRails])
  })
})
