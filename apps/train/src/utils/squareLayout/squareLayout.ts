/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackGeometry } from '../trackPoint'

export interface SquareLayout {
  origin: { x: number; y: number }
  rink: { x: number; y: number }
  stalls: [number, number, string][]
}

/** The lights on the square's Christmas tree, from the square's middle. */
export const TREE_LIGHTS: [number, number][] = [
  [-6, -18],
  [5, -12],
  [-9, -4],
  [8, 2],
  [-13, 9],
  [2, 7],
  [13, 10],
  [-2, -24],
]

/**
 * Where the village square sits inside the loop, and where its pond and market stalls go from
 * its middle, for a tall or a wide track.
 * @param geometry The track's shape.
 */
export default function squareLayout(geometry: TrackGeometry): SquareLayout {
  const origin = { x: geometry.centerX, y: geometry.centerY + 4 }
  if (geometry.vertical) {
    return {
      origin,
      rink: { x: 0, y: 62 },
      stalls: [
        [-34, -30, 'map-stall-red'],
        [34, -26, 'map-stall-green'],
      ],
    }
  }
  return {
    origin,
    rink: { x: -66, y: 8 },
    stalls: [
      [48, -10, 'map-stall-red'],
      [74, 6, 'map-stall-green'],
    ],
  }
}
