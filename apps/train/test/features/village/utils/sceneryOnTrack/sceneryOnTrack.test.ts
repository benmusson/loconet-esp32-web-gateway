/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageScenery } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'
import sceneryOnTrack from '../../../../../src/features/village/utils/sceneryOnTrack'

const tree = (x: number, y: number): VillageScenery => ({
  kind: 'tree',
  x,
  y,
  size: 100,
  tint: 0,
  mirror: false,
})

describe('sceneryOnTrack', () => {
  it('finds the pieces standing on the rails or in the sky', () => {
    expect(
      sceneryOnTrack(
        [tree(400, 130), tree(400, 175), tree(400, 30)],
        DEFAULT_TRACK_GEOMETRY
      )
    ).toEqual([1, 2])
  })
})
