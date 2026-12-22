/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import { DEFAULT_TRACK_GEOMETRY as geometry } from '../../../../../src/features/track/utils/trackGeometry'
import trackHit from '../../../../../src/features/track/utils/trackHit'

const joints = [
  { x: 100, y: 100, heading: 0, before: 20, after: 20 },
  { x: 300, y: 100, heading: 0, before: 20, after: 20 },
]

describe('trackHit', () => {
  it('finds a joint within reach', () => {
    const targets = { joints, selected: null, zones: [], geometry }
    expect(trackHit(targets, { x: 305, y: 104 }, 10)).toEqual({
      kind: 'joint',
      index: 1,
    })
    expect(trackHit(targets, { x: 200, y: 100 }, 10)).toBeNull()
  })
  it('finds whichever of the picked joint and its handles is nearer', () => {
    const targets = { joints, selected: 0, zones: [], geometry }
    expect(trackHit(targets, { x: 118, y: 100 }, 20)).toEqual({
      kind: 'handle',
      index: 0,
      side: 'after',
    })
    expect(trackHit(targets, { x: 104, y: 100 }, 20)).toEqual({
      kind: 'joint',
      index: 0,
    })
  })
  it('finds where a zone starts', () => {
    const targets = {
      joints: [],
      selected: null,
      zones: [{ sensor: 3, start: 0 }],
      geometry,
    }
    expect(trackHit(targets, { x: 380, y: 172 }, 10)).toEqual({
      kind: 'boundary',
      index: 0,
    })
  })
})
