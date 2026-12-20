import offsetPoint from '../offsetPoint'
import trackPoint, { LANDSCAPE, type TrackGeometry } from '../trackPoint'
import zoneSpan from '../zoneSpan'

export interface ZoneScenery {
  building: { x: number; y: number }
  plaque: { x: number; y: number; hanging: boolean }
  platform: { x: number; y: number; angle: number }
  arrival: { x: number; y: number }
}

export const BUILDING_DISTANCE = 48
const PLAQUE_DISTANCE = 23
const PLAQUE_BELOW = 23
const PLATFORM_DISTANCE = 17
const ARRIVAL_ABOVE = 36
const ARRIVAL_MARGIN = 14
const ARRIVAL_HALF_WIDTH = 36

/**
 * Where a zone's building, nameplate, platform and arrival sign go: the building outside the loop
 * beside the middle of the zone's stretch of track; the nameplate between building and track
 * where the track runs across, or under the building where it runs up and down; the arrival sign
 * just above the building, or below it where the nameplate is above, and never past the edge.
 * @param zone The zone number, counted from 1.
 * @param zoneCount How many zones the loop has.
 * @param geometry The track's shape; wide unless given.
 */
export default function zoneScenery(
  zone: number,
  zoneCount: number,
  geometry: TrackGeometry = LANDSCAPE
): ZoneScenery {
  const { center } = zoneSpan(zone, zoneCount)
  const point = trackPoint(center, geometry)
  const building = offsetPoint(center, BUILDING_DISTANCE, geometry)
  const across = Math.abs(Math.sin(((point.angle - 90) * Math.PI) / 180))
  const plaque =
    across > 0.7
      ? { ...offsetPoint(center, PLAQUE_DISTANCE, geometry), hanging: false }
      : { x: building.x, y: building.y + PLAQUE_BELOW, hanging: true }
  const platform = offsetPoint(center, PLATFORM_DISTANCE, geometry)
  const below = building.y > point.y && across > 0.7
  const arrival = {
    x: Math.min(
      geometry.width - ARRIVAL_HALF_WIDTH,
      Math.max(ARRIVAL_HALF_WIDTH, building.x)
    ),
    y: below
      ? Math.min(geometry.height - ARRIVAL_MARGIN, building.y + ARRIVAL_ABOVE)
      : Math.max(ARRIVAL_MARGIN, building.y - ARRIVAL_ABOVE),
  }
  return {
    building,
    plaque,
    platform: { ...platform, angle: point.angle },
    arrival,
  }
}
