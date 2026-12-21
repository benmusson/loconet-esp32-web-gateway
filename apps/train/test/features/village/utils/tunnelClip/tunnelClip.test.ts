/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import { LANDSCAPE } from '../../../../../src/features/village/utils/trackPoint'
import tunnelClip from '../../../../../src/features/village/utils/tunnelClip'

describe('tunnelClip', () => {
  it('clips nothing without tunnels', () => {
    expect(tunnelClip([], LANDSCAPE)).toBeUndefined()
  })
  it('cuts a hole for each tunnel out of the whole map', () => {
    const clip = tunnelClip([0.1, 0.6], LANDSCAPE) ?? ''
    expect(clip.startsWith("path(evenodd, 'M0 0H590V296H0Z")).toBe(true)
    expect(clip.match(/M/g)).toHaveLength(3)
    expect(clip.endsWith("Z')")).toBe(true)
  })
  it('makes the hole as wide as the tunnel mouth across the track', () => {
    const clip = tunnelClip([0.1], LANDSCAPE) ?? ''
    const ys = [...clip.matchAll(/[ML]([\d.]+) ([\d.]+)/g)]
      .slice(1)
      .map((match) => Number(match[2]))
    expect(Math.min(...ys)).toBeCloseTo(92 - 22, 0)
    expect(Math.max(...ys)).toBeCloseTo(92 + 22, 0)
  })
})
