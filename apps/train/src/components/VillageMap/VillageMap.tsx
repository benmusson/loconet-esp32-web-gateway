import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'

import useAnimatedFraction from '../../hooks/useAnimatedFraction'
import { TRACK } from '../../utils/trackPoint'
import zoneName from '../../utils/zoneName'
import zonePath from '../../utils/zonePath'
import zoneSpan from '../../utils/zoneSpan'
import MapScenery from '../MapScenery'
import MapTrain from '../MapTrain'
import MapZone from '../MapZone'
import './villageMap.css'

export interface VillageMapProps {
  train: TrainStatus
  config: TrainConfig
}

function mapLabel(train: TrainStatus, config: TrainConfig): string {
  if (train.zone === null)
    return 'Village map. The train has not been found yet.'
  const here = `The train is at the ${zoneName(config, train.zone)}`
  return train.next_zone === null
    ? `Village map. ${here}.`
    : `Village map. ${here}, next stop the ${zoneName(config, train.next_zone)}.`
}

/**
 * The loop around the village: its zones in order, stations marked, the next zone highlighted
 * and the train in the zone it last entered.
 */
export default function VillageMap({ train, config }: VillageMapProps) {
  const zoneCount = config.zones.length
  const known = train.zone !== null && train.zone <= zoneCount
  const target = known ? zoneSpan(train.zone ?? 1, zoneCount).center : null
  const fraction = useAnimatedFraction(target)
  const lightsOn =
    config.lights_function !== null &&
    (train.functions[config.lights_function] ?? false)

  return (
    <figure className="village-map">
      <svg
        viewBox={`0 0 ${TRACK.width} ${TRACK.height}`}
        role="img"
        aria-label={mapLabel(train, config)}
      >
        <MapScenery />
        <path className="map-bed" d={zonePath(1, 1, 0)} />
        {config.zones.map((zone, index) => (
          <MapZone
            key={zone.sensor}
            zone={zone}
            number={index + 1}
            zoneCount={zoneCount}
            current={train.zone === index + 1}
            next={train.next_zone === index + 1}
          />
        ))}
        {fraction === null ? (
          <g className="map-finding">
            <MapTrain fraction={null} lightsOn={lightsOn} />
            <text x={TRACK.centerX} y={TRACK.centerY + 28}>
              {train.state === 'locating'
                ? 'Finding the train'
                : 'Position not known'}
            </text>
          </g>
        ) : (
          <MapTrain fraction={fraction} lightsOn={lightsOn} />
        )}
      </svg>
    </figure>
  )
}
