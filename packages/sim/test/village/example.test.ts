/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { VillageBuilding } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import { DEFAULT_TRACK_GEOMETRY } from '../../../../apps/train/src/features/track/utils/trackGeometry/index.ts'
import buildingsOnTrack from '../../../../apps/train/src/features/village/utils/buildingsOnTrack/index.ts'
import example from '../../src/village/example.json' with { type: 'json' }

describe('the example village', () => {
  it('stands clear of the default loop', () => {
    const buildings = example.buildings as VillageBuilding[]
    expect(buildingsOnTrack(buildings, DEFAULT_TRACK_GEOMETRY)).toEqual([])
  })
})
