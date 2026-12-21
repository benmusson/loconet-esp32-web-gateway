/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import trackPoint, {
  LANDSCAPE,
  trackLength,
} from '../../../../../src/features/village/utils/trackPoint'
import tunnelStretch, {
  TUNNEL_LENGTH,
} from '../../../../../src/features/village/utils/tunnelStretch'

describe('tunnelStretch', () => {
  it('hides a fixed length of track around the middle of the zone', () => {
    const { from, to } = tunnelStretch(0.4, LANDSCAPE)
    expect((to - from) * trackLength(LANDSCAPE)).toBeCloseTo(TUNNEL_LENGTH)
    expect((from + to) / 2).toBeCloseTo(0.4)
    expect(trackPoint(from, LANDSCAPE)).not.toEqual(trackPoint(to, LANDSCAPE))
  })
})
