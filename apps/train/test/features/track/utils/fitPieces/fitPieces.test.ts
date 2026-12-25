/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'
import chainPath from '../../../../../src/features/track/utils/chainPath'
import fitPieces from '../../../../../src/features/track/utils/fitPieces'
import { GROUND_MARGIN } from '../../../../../src/features/track/utils/keepOnGround'
import { PIECE_SIDE_MARGIN } from '../../../../../src/features/track/utils/piecesOnGround'
import segmentPoints from '../../../../../src/features/track/utils/segmentPoints'
import type { TrackChain } from '../../../../../src/features/track/utils/trackChain'
import {
  STRAIGHT_UNIT,
  TRACK_RADII,
  TURN_STEP,
} from '../../../../../src/features/track/utils/trackPieces'
import type { TrackPose } from '../../../../../src/features/track/utils/trackPose'
import {
  HORIZON,
  PLAN_HEIGHT,
  PLAN_WIDTH,
} from '../../../../../src/features/village/utils/villagePlan'
import type { MapPoint } from '../../../../../src/utils/geometry'
import peanut from './peanutStroke.json'

function end(track: TrackChain): TrackPose {
  return track.segments.reduce<TrackPose>(
    (pose, segment) => segmentPoints(pose, segment).end,
    track.start
  )
}

function expectBuildable(track: TrackChain | null): TrackChain {
  expect(track).not.toBeNull()
  const built = track as TrackChain
  for (const segment of built.segments) {
    expect(['straight', 'curve']).toContain(segment.kind)
    if (segment.kind === 'curve') {
      expect(TRACK_RADII).toContain(segment.radius)
      expect(Math.abs(segment.turn % TURN_STEP)).toBe(0)
    } else {
      expect(segment.length).toBeGreaterThanOrEqual(STRAIGHT_UNIT)
    }
  }
  expect(built.start.heading % TURN_STEP).toBe(0)
  const turning = built.segments.reduce((sum, { turn }) => sum + turn, 0)
  expect(Math.abs(turning)).toBe(360)
  const last = end(built)
  expect(
    Math.hypot(last.x - built.start.x, last.y - built.start.y)
  ).toBeLessThan(0.5)
  for (const point of chainPath(built).points) {
    expect(point.y).toBeGreaterThanOrEqual(HORIZON + GROUND_MARGIN - 0.01)
    expect(point.y).toBeLessThanOrEqual(PLAN_HEIGHT - GROUND_MARGIN + 0.01)
    expect(point.x).toBeGreaterThanOrEqual(PIECE_SIDE_MARGIN - 0.01)
    expect(point.x).toBeLessThanOrEqual(PLAN_WIDTH - PIECE_SIDE_MARGIN + 0.01)
  }
  return built
}

function headingsOf(track: TrackChain): number[] {
  let pose: TrackPose = track.start
  return track.segments.map((segment) => {
    const heading = ((Math.round(pose.heading) % 360) + 360) % 360
    pose = segmentPoints(pose, segment).end
    return heading
  })
}

const curves = (track: TrackChain) =>
  track.segments.filter(({ kind }) => kind === 'curve')

function flips(track: TrackChain): number {
  const signs = curves(track).map(({ turn }) => Math.sign(turn))
  return signs.filter(
    (sign, index) => sign !== signs[(index + 1) % signs.length]
  ).length
}

function around(count: number, at: (angle: number) => MapPoint): MapPoint[] {
  return Array.from({ length: count }, (_, index) =>
    at((index / count) * Math.PI * 2)
  )
}

const oval = around(200, (angle) => {
  const x = Math.cos(angle)
  const ends = 260 * Math.sign(x) * Math.min(1, Math.abs(x) * 3)
  return { x: 400 + ends + 70 * x, y: 200 + 70 * Math.sin(angle) }
})

function roundedRectangle(): MapPoint[] {
  const points: MapPoint[] = []
  const corner = (cx: number, cy: number, from: number) => {
    for (let step = 0; step <= 12; step++) {
      const angle = from + (step / 12) * (Math.PI / 2)
      points.push({
        x: cx + 45 * Math.cos(angle),
        y: cy + 45 * Math.sin(angle),
      })
    }
  }
  corner(600, 270, 0)
  corner(200, 270, Math.PI / 2)
  corner(200, 120, Math.PI)
  corner(600, 120, (3 * Math.PI) / 2)
  return points
}

describe('fitPieces', () => {
  it('builds the peanut from straights and curves that close, with S-bends into the waist', () => {
    const track = expectBuildable(fitPieces(peanut))
    expect(flips(track)).toBeGreaterThanOrEqual(2)
    const headings = headingsOf(track)
    const count = track.segments.length
    const endLoop = track.segments.findIndex(
      (segment, index) =>
        segment.kind === 'curve' &&
        Math.abs(segment.turn) === 180 &&
        track.segments[(index + count - 1) % count].kind === 'straight' &&
        track.segments[(index + 1) % count].kind === 'straight'
    )
    expect(endLoop).toBeGreaterThanOrEqual(0)
    const runs = [(endLoop + count - 1) % count, (endLoop + 1) % count]
    for (const run of runs) expect(headings[run] % 180).toBe(0)
    expect(track.segments[endLoop]).toMatchObject({ kind: 'curve' })
    expect(
      track.segments.filter(({ kind }) => kind === 'straight').length
    ).toBeGreaterThanOrEqual(4)
  })
  it('makes an oval of two half circles and two straights', () => {
    const track = expectBuildable(fitPieces(oval))
    const turns = curves(track).map(({ turn }) => Math.abs(turn))
    expect(turns.reduce((sum, turn) => sum + turn, 0)).toBe(360)
    expect(turns).toEqual([180, 180])
    expect(
      track.segments.filter(({ kind }) => kind === 'straight')
    ).toHaveLength(2)
  })
  it('makes a rounded rectangle of four right-angle corners', () => {
    const track = expectBuildable(fitPieces(roundedRectangle()))
    expect(curves(track).map(({ turn }) => Math.abs(turn))).toEqual([
      90, 90, 90, 90,
    ])
  })
  it('refuses a scribble too small or too thin to be a loop', () => {
    expect(
      fitPieces(
        around(40, (a) => ({
          x: 400 + 10 * Math.cos(a),
          y: 200 + 10 * Math.sin(a),
        }))
      )
    ).toBeNull()
    expect(
      fitPieces(
        Array.from({ length: 50 }, (_, index) => ({
          x: 100 + index * 10,
          y: 200,
        }))
      )
    ).toBeNull()
  })
})
