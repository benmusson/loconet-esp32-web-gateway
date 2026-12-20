import type { TrackGeometry } from '../../utils/trackPoint'
import zonePath from '../../utils/zonePath'

export interface MapZoneGlowProps {
  number: number
  zoneCount: number
  geometry: TrackGeometry
  current: boolean
  next: boolean
}

/**
 * A soft glow under the stretch of track where the train is, or where it is heading.
 */
export default function MapZoneGlow({
  number,
  zoneCount,
  geometry,
  current,
  next,
}: MapZoneGlowProps) {
  if (!current && !next) return null
  return (
    <path
      className="map-zone-glow"
      data-current={current || undefined}
      data-next={next || undefined}
      d={zonePath(number, zoneCount, 0.006, geometry)}
    />
  )
}
