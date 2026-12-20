import trackPoint, { LANDSCAPE, type TrackGeometry } from '../trackPoint'
import zoneSpan from '../zoneSpan'

const STEPS = 24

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
  const from = start + gap
  const length = end - gap - from
  const points = Array.from({ length: STEPS + 1 }, (_, step) =>
    trackPoint(from + (length * step) / STEPS, geometry)
  )
  return points
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`
    )
    .join(' ')
}
