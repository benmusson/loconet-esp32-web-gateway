/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import trackPoint, {
  LANDSCAPE,
} from '../../../../../src/features/village/utils/trackPoint'
import zonePath from '../../../../../src/features/village/utils/zonePath'

describe('zonePath', () => {
  it('draws a line through points along the zone', () => {
    const path = zonePath(1, 4, 0, LANDSCAPE)
    const start = trackPoint(0, LANDSCAPE)
    expect(
      path.startsWith(`M${start.x.toFixed(1)} ${start.y.toFixed(1)}`)
    ).toBe(true)
    expect(path.split('L')).toHaveLength(25)
  })
  it('leaves a gap at the start of the zone', () => {
    expect(zonePath(1, 4, 0.01, LANDSCAPE)).not.toBe(
      zonePath(1, 4, 0, LANDSCAPE)
    )
  })
})
