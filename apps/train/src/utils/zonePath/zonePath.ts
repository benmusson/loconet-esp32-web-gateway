import stretchPath from '../stretchPath'
import { LANDSCAPE, type TrackGeometry } from '../trackPoint'
import zoneSpan from '../zoneSpan'

/**
 * The SVG path along the track for one zone, with a small gap at each end so neighbouring zones
 * read as separate segments.
 * @param zone The zone number, counted from 1.
 * @param zoneCount How many zones the loop has.
 * @param gap The fraction of the loop left out at each end.
 * @param geometry The track's shape; wide unless given.
 */
export default function zonePath(
  zone: number,
  zoneCount: number,
  gap = 0.004,
  geometry: TrackGeometry = LANDSCAPE
): string {
  const { start, end } = zoneSpan(zone, zoneCount)
  return stretchPath(start + gap, end - gap, geometry)
}
