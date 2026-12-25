/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'
import placeable from '../../../../../src/features/village/utils/placeable'

describe('placeable', () => {
  it('lets a building stand on the snow beside the track', () => {
    expect(
      placeable({ style: 'shop', x: 129, y: 79 }, DEFAULT_TRACK_GEOMETRY)
    ).toBe(true)
  })
  it('keeps buildings off the rails and out of the sky', () => {
    expect(
      placeable({ style: 'shop', x: 400, y: 100 }, DEFAULT_TRACK_GEOMETRY)
    ).toBe(false)
    expect(
      placeable({ style: 'shop', x: 400, y: 30 }, DEFAULT_TRACK_GEOMETRY)
    ).toBe(false)
  })
})
