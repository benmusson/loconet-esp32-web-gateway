/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type TrackGeometry, trackLength } from '../trackPoint'

export const TUNNEL_LENGTH = 64

/**
 * The stretch of track hidden inside a tunnel, centred on the tunnel's zone.
 * @param center The middle of the tunnel's zone, as a fraction of the loop.
 * @param geometry The track's shape.
 * @returns Where the train goes in and comes out, as fractions of the loop.
 */
export default function tunnelStretch(
  center: number,
  geometry: TrackGeometry
): { from: number; to: number } {
  const half = TUNNEL_LENGTH / 2 / trackLength(geometry)
  return { from: center - half, to: center + half }
}
