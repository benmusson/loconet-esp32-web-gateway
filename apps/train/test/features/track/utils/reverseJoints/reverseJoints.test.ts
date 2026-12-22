/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import reverseJoints from '../../../../../src/features/track/utils/reverseJoints'

const joint = (x: number, heading: number, before: number, after: number) => ({
  x,
  y: 0,
  heading,
  before,
  after,
})

describe('reverseJoints', () => {
  it('runs the loop the other way from the same first joint', () => {
    expect(
      reverseJoints([
        joint(1, 0, 5, 6),
        joint(2, 90, 7, 8),
        joint(3, 300, 9, 10),
      ])
    ).toEqual([joint(1, 180, 6, 5), joint(3, 120, 10, 9), joint(2, 270, 8, 7)])
  })
})
