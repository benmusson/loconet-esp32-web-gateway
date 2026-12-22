/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'
import loopPath from '../../../../../src/features/village/utils/loopPath'

describe('loopPath', () => {
  it('draws the loop from the first station round and closes it', () => {
    const path = loopPath(DEFAULT_TRACK_GEOMETRY)
    expect(path.startsWith('M378.0 170.0 L')).toBe(true)
    expect(path.endsWith('Z')).toBe(true)
    expect(path.split('L').length).toBe(
      DEFAULT_TRACK_GEOMETRY.points.length / 3
    )
  })
})
