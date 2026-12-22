/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'
import placementPenalty from '../../../../../src/features/village/utils/placementPenalty'

const box = (x: number, y: number) => ({ x, y, halfWidth: 10, halfHeight: 8 })

describe('placementPenalty', () => {
  it('is nothing for scenery on open snow', () => {
    const placement = {
      label: box(400, 200),
      building: box(400, 230),
      rest: [],
    }
    expect(placementPenalty(placement, DEFAULT_TRACK_GEOMETRY, [])).toBe(0)
  })
  it('weighs landing on placed scenery above a name on the rails', () => {
    const crowded = placementPenalty(
      { label: box(400, 200), building: box(400, 230), rest: [] },
      DEFAULT_TRACK_GEOMETRY,
      [box(400, 200)]
    )
    const onRails = placementPenalty(
      { label: box(400, 170), building: box(400, 230), rest: [] },
      DEFAULT_TRACK_GEOMETRY,
      []
    )
    expect(crowded).toBeGreaterThan(onRails)
    expect(onRails).toBeGreaterThan(0)
  })
  it('counts anything in the sky as worse than landing on what is placed', () => {
    const sky = { label: box(400, 200), building: box(400, 30), rest: [] }
    const crowded = { label: box(400, 200), building: box(400, 250), rest: [] }
    const penalty = (placement: typeof sky, taken: ReturnType<typeof box>[]) =>
      placementPenalty(placement, DEFAULT_TRACK_GEOMETRY, taken)
    expect(penalty(sky, [])).toBe(33)
    expect(
      penalty({ ...sky, building: box(400, 250), label: box(400, 30) }, [])
    ).toBe(32)
    expect(penalty(crowded, [box(400, 250)])).toBeLessThan(penalty(sky, []))
  })
})
