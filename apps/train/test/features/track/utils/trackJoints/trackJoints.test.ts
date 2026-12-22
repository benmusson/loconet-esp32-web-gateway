/* SPDX-License-Identifier: GPL-3.0-or-later */
import { DEFAULT_TRACK, type VillageTrack } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import jointsTrack from '../../../../../src/features/track/utils/jointsTrack'
import trackJoints from '../../../../../src/features/track/utils/trackJoints'

const flat = {
  kind: 'straight' as const,
  length: 0,
  radius: 0,
  turn: 0,
  x: 0,
  y: 0,
  heading: 0,
  start_handle: 0,
  end_handle: 0,
}

describe('trackJoints', () => {
  it('gives the default loop back the same through its joints', () => {
    const joints = trackJoints(DEFAULT_TRACK)
    expect(joints).toHaveLength(DEFAULT_TRACK.segments.length)
    expect(jointsTrack(joints)).toEqual(DEFAULT_TRACK)
  })
  it('turns straights and curves into joints with handles of the same shape', () => {
    const track: VillageTrack = {
      start: { x: 300, y: 100, heading: 0 },
      segments: [
        { ...flat, length: 90 },
        { ...flat, kind: 'curve', radius: 50, turn: -90 },
      ],
      zones: [],
    }
    const joints = trackJoints(track)
    expect(joints).toHaveLength(3)
    expect(joints[0].after).toBeCloseTo(30)
    expect(joints[1]).toMatchObject({ x: 390, heading: 0, before: 30 })
    expect(joints[1].after).toBeCloseTo((4 / 3) * Math.tan(Math.PI / 8) * 50)
    expect(joints[2].x).toBeCloseTo(440)
    expect(joints[2].y).toBeCloseTo(150)
    expect(joints[2].heading).toBeCloseTo(90)
  })
  it('closes the gap the pieces leave with a joint back to the start', () => {
    const track: VillageTrack = {
      start: { x: 100, y: 100, heading: 0 },
      segments: [{ ...flat, length: 120 }],
      zones: [],
    }
    const [start, end] = trackJoints(track)
    expect(end.after).toBeCloseTo(40)
    expect(start.before).toBeCloseTo(40)
  })
})
