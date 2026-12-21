/* SPDX-License-Identifier: GPL-3.0-or-later */
import stretchPath from '../stretchPath'
import type { TrackGeometry } from '../trackPoint'
import zoneSpan from '../zoneSpan'

/**
 * The SVG path along the track for one zone, with a small gap at each end so neighbouring zones
 * read as separate segments.
 * @param zone The zone number, counted from 1.
 * @param zoneCount How many zones the loop has.
 * @param gap The fraction of the loop left out at each end.
 * @param geometry The track's shape.
 */
export default function zonePath(
  zone: number,
  zoneCount: number,
  gap = 0.004,
  geometry: TrackGeometry
): string {
  const { start, end } = zoneSpan(zone, zoneCount)
  return stretchPath(start + gap, end - gap, geometry)
}
