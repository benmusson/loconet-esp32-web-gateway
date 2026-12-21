/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface MapPoint {
  x: number
  y: number
}

/** The layout's size in drawing units, seen from above with the room at the bottom. */
export const PLAN_WIDTH = 800
export const PLAN_HEIGHT = 340

/** Where the snow meets the night sky behind the layout, in drawing units from the top. */
export const HORIZON = 50

/**
 * The real loop along the bay window, in drawing units, in the order the train passes going
 * forward (counter-clockwise from above): along the front past the first station, down the
 * slant towards the room past the second, round the wide right turn, back along the straight
 * under the window and round the tight left turn to the front again. Both straights run exactly
 * level.
 */
export const TRACK_WAYPOINTS: readonly MapPoint[] = [
  { x: 378, y: 170 },
  { x: 430, y: 170 },
  { x: 472, y: 170 },
  { x: 508, y: 179 },
  { x: 532, y: 202 },
  { x: 556, y: 228 },
  { x: 580, y: 258 },
  { x: 605, y: 285 },
  { x: 636, y: 304 },
  { x: 672, y: 312 },
  { x: 706, y: 308 },
  { x: 734, y: 290 },
  { x: 750, y: 258 },
  { x: 754, y: 214 },
  { x: 746, y: 170 },
  { x: 728, y: 130 },
  { x: 700, y: 104 },
  { x: 660, y: 92 },
  { x: 610, y: 92 },
  { x: 500, y: 92 },
  { x: 400, y: 92 },
  { x: 300, y: 92 },
  { x: 200, y: 92 },
  { x: 145, y: 92 },
  { x: 96, y: 103 },
  { x: 60, y: 128 },
  { x: 43, y: 164 },
  { x: 45, y: 198 },
  { x: 63, y: 222 },
  { x: 98, y: 234 },
  { x: 136, y: 232 },
  { x: 167, y: 218 },
  { x: 197, y: 194 },
  { x: 228, y: 176 },
  { x: 262, y: 170 },
  { x: 320, y: 170 },
]

/** The waypoints where the two stations stand: the front straight, then the slant. */
export const STATION_WAYPOINTS: readonly [number, number] = [0, 5]
