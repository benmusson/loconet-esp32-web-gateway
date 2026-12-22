/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackSegment } from '@loconet-web-gateway/api'

/**
 * The curve radii a drawn loop uses, tightest first, in map units: the tightest a little over a carriage long, the
 * widest for an end loop across a wide layout.
 */
export const TRACK_RADII: readonly number[] = [35, 55, 80, 100, 120]

/** The step curves turn in, in degrees: a sixth of a right angle, as sectional track comes. */
export const TURN_STEP = 15

/** The radius a new curve takes when nothing says otherwise. */
export const CURVE_RADIUS = 55

/** The step straights come in, in map units; the closing adjustment trims them to whole units. */
export const STRAIGHT_UNIT = 10

/** A whole turn in steps. */
export const STEPS_ROUND = 360 / TURN_STEP

const BLANK: TrackSegment = {
  kind: 'straight',
  length: 0,
  radius: 0,
  turn: 0,
  x: 0,
  y: 0,
  heading: 0,
  start_handle: 0,
  end_handle: 0,
}

/**
 * A straight piece.
 * @param length How long it is, in map units.
 */
export const straightPiece = (length: number): TrackSegment => ({
  ...BLANK,
  length,
})

/**
 * A curved piece.
 * @param radius Its radius, in map units.
 * @param turn How far it turns, in degrees; positive turns left.
 */
export const curvePiece = (radius: number, turn: number): TrackSegment => ({
  ...BLANK,
  kind: 'curve',
  radius,
  turn,
})

/**
 * The radius in the set nearest a radius.
 * @param radius Any radius.
 */
export function nearestRadius(radius: number): number {
  return TRACK_RADII.reduce((best, each) =>
    Math.abs(each - radius) < Math.abs(best - radius) ? each : best
  )
}
