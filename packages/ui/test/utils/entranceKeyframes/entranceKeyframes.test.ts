/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import entranceKeyframes from '../../../src/utils/entranceKeyframes'

describe('entranceKeyframes', () => {
  it('slides a pushed view in from the end and a popped one from the start', () => {
    expect(entranceKeyframes('push', false)[0].transform).toContain('28%')
    expect(entranceKeyframes('pop', false)[0].transform).toContain('-20%')
  })
  it('lifts a presented view up from below', () => {
    expect(entranceKeyframes('present', false)[0].transform).toContain('48px')
  })
  it('only fades when dismissed back or with less motion', () => {
    const fade = [{ opacity: 0 }, { opacity: 1 }]
    expect(entranceKeyframes('dismiss', false)).toEqual(fade)
    expect(entranceKeyframes('push', true)).toEqual(fade)
  })
  it('ends where the view rests', () => {
    for (const motion of ['push', 'pop', 'present', 'dismiss'] as const) {
      const last = entranceKeyframes(motion, false).at(-1)
      expect(last?.opacity).toBe(1)
    }
  })
})
