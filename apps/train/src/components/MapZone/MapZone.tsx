import type { TrainZone } from '@loconet-gateway/api'

import offsetPoint from '../../utils/offsetPoint'
import zonePath from '../../utils/zonePath'
import zoneSpan from '../../utils/zoneSpan'

export interface MapZoneProps {
  zone: TrainZone
  number: number
  zoneCount: number
  current: boolean
  next: boolean
}

const LABEL_LENGTH = 14

function shortName(name: string): string {
  return name.length > LABEL_LENGTH
    ? `${name.slice(0, LABEL_LENGTH - 1)}…`
    : name
}

/**
 * One zone of the loop: its stretch of track, its name inside the loop and a station house
 * outside it for stations.
 */
export default function MapZone({
  zone,
  number,
  zoneCount,
  current,
  next,
}: MapZoneProps) {
  const { center } = zoneSpan(number, zoneCount)
  const label = offsetPoint(center, -24)
  const house = offsetPoint(center, 20)
  return (
    <g
      className="map-zone"
      data-current={current || undefined}
      data-next={next || undefined}
      data-station={zone.station || undefined}
    >
      <path className="map-zone-track" d={zonePath(number, zoneCount)} />
      <text className="map-zone-label" x={label.x} y={label.y}>
        {shortName(zone.name)}
      </text>
      {zone.station && (
        <g
          className="map-station"
          transform={`translate(${house.x.toFixed(1)} ${house.y.toFixed(1)})`}
        >
          <path d="M-7 1 0 -6 7 1V7H-7Z" />
          <rect x="-2" y="2" width="4" height="5" />
        </g>
      )}
    </g>
  )
}
