/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageTrack } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import editPiece, {
  type PieceChange,
} from '../../../../../src/features/track/utils/editPiece'
import fitPieces from '../../../../../src/features/track/utils/fitPieces'
import segmentPoints from '../../../../../src/features/track/utils/segmentPoints'
import {
  curvePiece,
  straightPiece,
} from '../../../../../src/features/track/utils/trackPieces'
import type { TrackPose } from '../../../../../src/features/track/utils/trackPose'
import peanut from '../fitPieces/peanutStroke.json'

const oval: VillageTrack = {
  start: { x: 200, y: 120, heading: 0 },
  segments: [
    straightPiece(300),
    curvePiece(55, -180),
    straightPiece(300),
    curvePiece(55, -180),
  ],
  zones: [],
}

const square: VillageTrack = {
  start: { x: 200, y: 100, heading: 0 },
  segments: [
    straightPiece(300),
    curvePiece(55, -90),
    straightPiece(100),
    curvePiece(55, -90),
    straightPiece(300),
    curvePiece(55, -90),
    straightPiece(100),
    curvePiece(55, -90),
  ],
  zones: [],
}

function gap(track: VillageTrack): number {
  const end = track.segments.reduce<TrackPose>(
    (pose, segment) => segmentPoints(pose, segment).end,
    track.start
  )
  return Math.hypot(end.x - track.start.x, end.y - track.start.y)
}

const CHANGES: Record<'straight' | 'curve', PieceChange[]> = {
  straight: [
    'longer',
    'shorter',
    'remove',
    'addStraight',
    'addLeft',
    'addRight',
  ],
  curve: [
    'wider',
    'tighter',
    'more',
    'less',
    'remove',
    'addStraight',
    'addLeft',
    'addRight',
  ],
}

describe('editPiece', () => {
  it('keeps the peanut closed after every change that can be made', () => {
    const track = fitPieces(peanut) as VillageTrack
    let made = 0
    track.segments.forEach((segment, index) => {
      for (const change of CHANGES[segment.kind as 'straight' | 'curve']) {
        const edited = editPiece(track, index, change)
        if (!edited) continue
        made++
        expect(gap(edited)).toBeLessThan(0.5)
        const turning = edited.segments.reduce((sum, { turn }) => sum + turn, 0)
        expect(Math.abs(turning)).toBe(360)
      }
    })
    expect(made).toBeGreaterThan(track.segments.length)
  })
  it('makes a straight one unit longer and closes round it', () => {
    const edited = editPiece(oval, 0, 'longer') as VillageTrack
    expect(edited.segments[0].length).toBe(310)
    expect(edited.segments[2].length).toBe(310)
    expect(gap(edited)).toBeLessThan(0.5)
  })
  it('turns one corner more and the opposite corner less', () => {
    const edited = editPiece(square, 1, 'more') as VillageTrack
    expect(edited.segments[1].turn).toBe(-105)
    expect(edited.segments[5].turn).toBe(-75)
    expect(gap(edited)).toBeLessThan(0.5)
  })
  it('adds a one-unit straight after a piece, joined to the straight after it', () => {
    const edited = editPiece(oval, 1, 'addStraight') as VillageTrack
    expect(edited.segments.map(({ kind }) => kind)).toEqual([
      'straight',
      'curve',
      'straight',
      'curve',
    ])
    expect(edited.segments[2].length).toBe(edited.segments[0].length)
    expect(gap(edited)).toBeLessThan(0.5)
  })
  it('adds a one-step curve of the picked curve’s radius, joined to it, taking its turn from the opposite corner', () => {
    const edited = editPiece(square, 1, 'addRight') as VillageTrack
    expect(edited.segments).toHaveLength(8)
    expect(edited.segments[1]).toMatchObject({ radius: 55, turn: -105 })
    expect(edited.segments[5].turn).toBe(-75)
    expect(gap(edited)).toBeLessThan(0.5)
  })
  it('refuses an added curve no curve can balance', () => {
    expect(editPiece(oval, 0, 'addLeft')).toBeNull()
  })
  it('refuses a change the loop cannot close after', () => {
    expect(editPiece(oval, 1, 'tighter')).toBeNull()
    expect(editPiece(oval, 0, 'wider')).toBeNull()
    expect(editPiece(oval, 1, 'remove')).toBeNull()
    expect(editPiece(oval, 1, 'more')).toBeNull()
  })
})
