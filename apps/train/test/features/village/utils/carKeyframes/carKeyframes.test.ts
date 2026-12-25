/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'
import carKeyframes from '../../../../../src/features/village/utils/carKeyframes'
import { trackLength } from '../../../../../src/features/village/utils/trackPoint'

const corner = 0.3

describe('carKeyframes', () => {
  it('places the car on the track at each time, offset from 0 to 1', () => {
    const frames = carKeyframes(
      [
        { ms: 0, fraction: 0 },
        { ms: 500, fraction: 0.1 },
        { ms: 1_000, fraction: 0.2 },
      ],
      { behind: 0, turns: true },
      DEFAULT_TRACK_GEOMETRY
    )
    expect(frames.map((frame) => frame.offset)).toEqual([0, 0.5, 1])
    expect(frames[0].transform).toMatch(
      /^translate\(378\.00px, 170\.00px\) rotate\(-?0\.0deg\)$/
    )
  })
  it('puts a car further back along the track', () => {
    const [frame] = carKeyframes(
      [{ ms: 0, fraction: 50 / trackLength(DEFAULT_TRACK_GEOMETRY) }],
      { behind: 29, turns: true },
      DEFAULT_TRACK_GEOMETRY
    )
    const x = Number(/translate\(([\d.]+)px/.exec(String(frame.transform))?.[1])
    expect(x).toBeCloseTo(378 + 50 - 29, 0)
  })
  it('only moves steam, without turning it', () => {
    const [frame] = carKeyframes(
      [{ ms: 0, fraction: corner }],
      { behind: -13, turns: false },
      DEFAULT_TRACK_GEOMETRY
    )
    expect(String(frame.transform)).not.toContain('rotate')
  })
  it('never turns a full circle between frames', () => {
    const frames = carKeyframes(
      [
        { ms: 0, fraction: 0.97 },
        { ms: 100, fraction: 0.995 },
        { ms: 200, fraction: 0.01 },
      ],
      { behind: 0, turns: true },
      DEFAULT_TRACK_GEOMETRY
    )
    const angles = frames.map((frame) =>
      Number(/rotate\((-?[\d.]+)deg/.exec(String(frame.transform))?.[1])
    )
    expect(Math.abs(angles[2] - angles[1])).toBeLessThan(90)
    expect(Math.abs(angles[1] - angles[0])).toBeLessThan(90)
  })
})
