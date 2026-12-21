/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackGeometry } from '../trackPoint'

/**
 * Whether a point of the drawing is on the snow: below the sky and clear of the edges.
 * @param point The point, in drawing units.
 * @param geometry The drawing's size and where its sky ends.
 * @param margin How far from the edges and the sky it must be.
 */
export default function onGround(
  point: { x: number; y: number },
  geometry: Pick<TrackGeometry, 'width' | 'height' | 'horizon'>,
  margin: number
): boolean {
  return (
    point.x > margin &&
    point.x < geometry.width - margin &&
    point.y > geometry.horizon &&
    point.y < geometry.height - margin
  )
}
