/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import onTrackWords from '../../../../../src/features/settings/utils/onTrackWords'

describe('onTrackWords', () => {
  it('names what stands on the track', () => {
    expect(onTrackWords(1, 0)).toBe('1 building is on the track')
    expect(onTrackWords(2, 0)).toBe('2 buildings are on the track')
    expect(onTrackWords(0, 1)).toBe('1 piece of scenery is on the track')
    expect(onTrackWords(2, 3)).toBe(
      '2 buildings and 3 pieces of scenery are on the track'
    )
  })
})
