/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import stretchPath from '../../../../../src/features/village/utils/stretchPath'
import trackPoint, {
  LANDSCAPE,
} from '../../../../../src/features/village/utils/trackPoint'

describe('stretchPath', () => {
  it('runs along the track from one point to the other', () => {
    const path = stretchPath(0.1, 0.2, LANDSCAPE)
    const start = trackPoint(0.1, LANDSCAPE)
    const end = trackPoint(0.2, LANDSCAPE)
    expect(
      path.startsWith(`M${start.x.toFixed(1)} ${start.y.toFixed(1)}`)
    ).toBe(true)
    expect(path.endsWith(`L${end.x.toFixed(1)} ${end.y.toFixed(1)}`)).toBe(true)
  })
})
