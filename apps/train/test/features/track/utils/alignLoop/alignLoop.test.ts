/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import alignLoop from '../../../../../src/features/track/utils/alignLoop'
import { loopArea } from '../../../../../src/features/track/utils/fitStroke'
import loopThrough from '../../../../../src/features/track/utils/loopThrough'
import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'

const clockwise = loopThrough([
  { x: 100, y: 100 },
  { x: 700, y: 100 },
  { x: 700, y: 300 },
  { x: 380, y: 300 },
  { x: 100, y: 300 },
])

describe('alignLoop', () => {
  it('runs a new loop the same way round as the old one', () => {
    const aligned = alignLoop(clockwise, DEFAULT_TRACK_GEOMETRY)
    expect(Math.sign(loopArea(aligned))).toBe(
      Math.sign(loopArea(DEFAULT_TRACK_GEOMETRY.points))
    )
  })
  it('starts at the joint nearest the old start', () => {
    const [first] = alignLoop(clockwise, DEFAULT_TRACK_GEOMETRY)
    expect(first).toMatchObject({ x: 380, y: 300 })
  })
})
