/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackSegment, VillageTrack } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import appendPiece from '../../../../../src/features/track/utils/appendPiece'
import buildStart, {
  BUILD_START,
} from '../../../../../src/features/track/utils/buildStart'
import closeable from '../../../../../src/features/track/utils/closeable'
import closeOpen from '../../../../../src/features/track/utils/closeOpen'
import removeLast from '../../../../../src/features/track/utils/removeLast'
import trackEnd from '../../../../../src/features/track/utils/trackEnd'
import {
  curvePiece,
  straightPiece,
} from '../../../../../src/features/track/utils/trackPieces'

function build(pieces: readonly TrackSegment[]): VillageTrack | null {
  let track: VillageTrack | null = buildStart()
  for (const piece of pieces) {
    if (!track) return null
    track = appendPiece(track, piece)
  }
  return track
}

const times = (count: number, piece: TrackSegment) =>
  Array.from({ length: count }, () => piece)

function expectClosed(track: VillageTrack) {
  const end = trackEnd(track)
  expect(Math.hypot(end.x - track.start.x, end.y - track.start.y)).toBeLessThan(
    0.5
  )
  expect(track.segments.reduce((sum, { turn }) => sum + turn, 0)).toBe(360)
}

describe('building a track piece by piece', () => {
  it('starts with one straight running level', () => {
    expect(buildStart()).toMatchObject({
      start: BUILD_START,
      segments: [{ kind: 'straight' }],
    })
  })
  it('closes 24 left curves of 15° into a circle', () => {
    const track = build(times(24, curvePiece(55, 15))) as VillageTrack
    expect(closeable(track)).toBe(true)
    const closed = closeOpen(track) as VillageTrack
    expect(closed.segments.every(({ kind }) => kind === 'curve')).toBe(true)
    expectClosed(closed)
  })
  it('closes 12 left curves of 30° too', () => {
    const track = build(times(12, curvePiece(55, 30))) as VillageTrack
    expectClosed(closeOpen(track) as VillageTrack)
  })
  it('closes an oval of straights and two half circles', () => {
    const half = times(6, curvePiece(55, 30))
    const run = times(3, straightPiece(80))
    const track = build([...run, ...half, ...run, ...half]) as VillageTrack
    expect(closeable(track)).toBe(true)
    expectClosed(closeOpen(track) as VillageTrack)
  })
  it('offers no close while the end is far from the start', () => {
    const track = build(times(9, curvePiece(55, 30))) as VillageTrack
    expect(closeable(track)).toBe(false)
  })
  it('refuses to close when the end is near but turned the wrong way', () => {
    const track = build([
      ...times(11, curvePiece(55, 30)),
      curvePiece(55, 15),
    ]) as VillageTrack
    expect(closeOpen(track)).toBeNull()
  })
  it('takes the last piece off but keeps the first', () => {
    const track = build([curvePiece(55, 30), straightPiece(40)]) as VillageTrack
    expect(removeLast(track).segments).toHaveLength(2)
    expect(removeLast(buildStart()).segments).toHaveLength(1)
  })
  it('refuses a piece that would leave the ground', () => {
    const track = buildStart()
    expect(appendPiece(track, straightPiece(800))).toBeNull()
    expect(appendPiece(track, curvePiece(55, -90))).toBeNull()
  })
  it('refuses a piece that runs over track already laid', () => {
    const track = build(times(12, curvePiece(55, 30))) as VillageTrack
    expect(appendPiece(track, curvePiece(55, 60))).toBeNull()
  })
})
