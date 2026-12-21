/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import loopPath from '../../../../../src/features/village/utils/loopPath'
import { VILLAGE_TRACK } from '../../../../../src/features/village/utils/trackPoint'

describe('loopPath', () => {
  it('draws the loop from the first station round and closes it', () => {
    const path = loopPath(VILLAGE_TRACK)
    expect(path.startsWith('M378.0 170.0 L')).toBe(true)
    expect(path.endsWith('Z')).toBe(true)
    expect(path.split('L').length).toBe(VILLAGE_TRACK.points.length / 3)
  })
})
