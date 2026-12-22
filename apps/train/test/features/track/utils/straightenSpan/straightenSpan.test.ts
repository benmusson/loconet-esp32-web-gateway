/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import loopThrough from '../../../../../src/features/track/utils/loopThrough'
import straightenSpan from '../../../../../src/features/track/utils/straightenSpan'

describe('straightenSpan', () => {
  it('points both ends of the piece along it', () => {
    const joints = straightenSpan(
      loopThrough([
        { x: 200, y: 100 },
        { x: 500, y: 100 },
        { x: 500, y: 280 },
      ]),
      0
    )
    expect(joints[0]).toMatchObject({ heading: 0, after: 100 })
    expect(joints[1]).toMatchObject({ heading: 0, before: 100 })
  })
})
