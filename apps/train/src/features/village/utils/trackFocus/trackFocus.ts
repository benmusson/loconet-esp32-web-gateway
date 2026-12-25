/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Rect } from '../mapCamera'
import type { ZoneLayout } from '../placeZones'
import { grownBoard, growPoint, MOST_SIGN_BOOST } from '../signRoom'
import type { TrackGeometry } from '../trackPoint'

const MARGIN = 10

/**
 * The part of the map the overview must show whole for this track: every point of the loop and every station board
 * at the largest it grows, with a little room round them.
 * @param geometry The track's shape.
 * @param zones Where each zone's scenery and name were placed.
 */
export default function trackFocus(
  geometry: TrackGeometry,
  zones: readonly ZoneLayout[]
): Rect {
  const boards = zones
    .filter(({ zone }) => zone.station)
    .map(({ label, scenery, room }) =>
      grownBoard(
        {
          box: {
            ...scenery.plaque,
            halfWidth: label.width / 2,
            halfHeight: label.height / 2,
          },
          grow: growPoint(scenery.grow),
        },
        Math.min(room, MOST_SIGN_BOOST)
      )
    )
  const xs = [
    ...geometry.points.map(({ x }) => x),
    ...boards.flatMap(({ x, halfWidth }) => [x - halfWidth, x + halfWidth]),
  ]
  const ys = [
    ...geometry.points.map(({ y }) => y),
    ...boards.flatMap(({ y, halfHeight }) => [y - halfHeight, y + halfHeight]),
  ]
  const x = Math.min(...xs) - MARGIN
  const y = Math.min(...ys) - MARGIN
  return {
    x,
    y,
    width: Math.max(...xs) + MARGIN - x,
    height: Math.max(...ys) + MARGIN - y,
  }
}

/**
 * The smallest rectangle holding two others.
 * @param a One rectangle.
 * @param b Another.
 */
export function unionRect(a: Rect, b: Rect): Rect {
  const x = Math.min(a.x, b.x)
  const y = Math.min(a.y, b.y)
  return {
    x,
    y,
    width: Math.max(a.x + a.width, b.x + b.width) - x,
    height: Math.max(a.y + a.height, b.y + b.height) - y,
  }
}
