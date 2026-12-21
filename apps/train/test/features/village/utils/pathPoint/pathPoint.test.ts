/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import pathPoint from '../../../../../src/features/village/utils/pathPoint'

const path = [
  { ms: 0, fraction: 0.9 },
  { ms: 100, fraction: 0.98 },
  { ms: 200, fraction: 0.02 },
]

describe('pathPoint', () => {
  it('reads the points themselves', () => {
    expect(pathPoint(path, 0)).toBeCloseTo(0.9)
    expect(pathPoint(path, 100)).toBeCloseTo(0.98)
  })
  it('goes between points the short way round the loop', () => {
    expect(pathPoint(path, 50)).toBeCloseTo(0.94)
    expect(pathPoint(path, 150)).toBeCloseTo(0)
  })
  it('holds the last point once the path has run out', () => {
    expect(pathPoint(path, 5_000)).toBeCloseTo(0.02)
  })
})
