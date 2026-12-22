/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import moveHandle, {
  handlePoint,
} from '../../../../../src/features/track/utils/moveHandle'

const joint = { x: 100, y: 100, heading: 0, before: 20, after: 30 }

describe('moveHandle', () => {
  it('turns the track through the joint towards the handle', () => {
    const [after] = moveHandle([joint], 0, 'after', { x: 100, y: 140 })
    expect(after).toMatchObject({ heading: 90, after: 40, before: 20 })
    const [before] = moveHandle([joint], 0, 'before', { x: 100, y: 140 })
    expect(before).toMatchObject({ heading: 270, before: 40, after: 30 })
  })
  it('finds each handle along the way the track runs', () => {
    expect(handlePoint(joint, 'after')).toEqual({ x: 130, y: 100 })
    expect(handlePoint(joint, 'before').x).toBeCloseTo(80)
  })
})
