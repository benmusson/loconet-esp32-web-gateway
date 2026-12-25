/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'
import trackPoint, {
  trackLength,
} from '../../../../../src/features/village/utils/trackPoint'

const around = (steps: number) =>
  Array.from({ length: steps }, (_, step) =>
    trackPoint(step / steps, DEFAULT_TRACK_GEOMETRY)
  )

describe('trackPoint', () => {
  it('starts at the first station on the front straight, heading right', () => {
    const point = trackPoint(0, DEFAULT_TRACK_GEOMETRY)
    expect(point.x).toBeCloseTo(378)
    expect(point.y).toBeCloseTo(170)
    expect(point.angle).toBeCloseTo(0)
  })
  it('runs the back straight exactly level, right to left', () => {
    const back = around(400).filter(
      (point) => point.y < 120 && point.x > 220 && point.x < 580
    )
    expect(back.length).toBeGreaterThan(20)
    for (const point of back) {
      expect(point.y).toBeCloseTo(92, 6)
      expect(Math.abs(point.angle)).toBeCloseTo(180, 4)
    }
  })
  it('goes round counter-clockwise seen from above with the room at the bottom', () => {
    const points = around(200)
    const area = points.reduce((sum, point, index) => {
      const next = points[(index + 1) % points.length]
      return sum + point.x * next.y - next.x * point.y
    }, 0)
    expect(area).toBeLessThan(0)
  })
  it('passes the second station on the slant towards the room', () => {
    const [first, second] = DEFAULT_TRACK_GEOMETRY.stations
    expect(first).toBe(0)
    const point = trackPoint(second, DEFAULT_TRACK_GEOMETRY)
    expect(point.x).toBeCloseTo(556)
    expect(point.y).toBeCloseTo(228)
    expect(point.angle).toBeGreaterThan(30)
    expect(point.angle).toBeLessThan(70)
  })
  it('stays inside its drawing and below the sky', () => {
    for (const point of around(100)) {
      expect(point.x).toBeGreaterThan(0)
      expect(point.x).toBeLessThan(DEFAULT_TRACK_GEOMETRY.width)
      expect(point.y).toBeGreaterThan(DEFAULT_TRACK_GEOMETRY.horizon)
      expect(point.y).toBeLessThan(DEFAULT_TRACK_GEOMETRY.height)
    }
  })
  it('turns smoothly, never sharply between nearby points', () => {
    const points = around(600)
    points.forEach((point, index) => {
      const next = points[(index + 1) % points.length]
      const turn = Math.abs(((next.angle - point.angle + 540) % 360) - 180)
      expect(turn).toBeLessThan(6)
    })
  })
  it('measures its length from the evenly spaced points', () => {
    const points = around(DEFAULT_TRACK_GEOMETRY.points.length)
    const step = Math.hypot(
      points[1].x - points[0].x,
      points[1].y - points[0].y
    )
    expect(trackLength(DEFAULT_TRACK_GEOMETRY)).toBeCloseTo(
      step * DEFAULT_TRACK_GEOMETRY.points.length,
      -1
    )
  })
  it('wraps fractions outside 0..1', () => {
    expect(trackPoint(1.25, DEFAULT_TRACK_GEOMETRY)).toEqual(
      trackPoint(0.25, DEFAULT_TRACK_GEOMETRY)
    )
    expect(trackPoint(-0.75, DEFAULT_TRACK_GEOMETRY).x).toBeCloseTo(
      trackPoint(0.25, DEFAULT_TRACK_GEOMETRY).x
    )
  })
})
