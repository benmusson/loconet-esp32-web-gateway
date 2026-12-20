import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'

import useMapGeometry from '../../hooks/useMapGeometry'
import useStartMoment from '../../hooks/useStartMoment'
import useTrain from '../../hooks/useTrain'
import buildingFor from '../../utils/buildingFor'
import describeStatus from '../../utils/describeStatus'
import isMoving from '../../utils/isMoving'
import isPowered from '../../utils/isPowered'
import numberedZones from '../../utils/numberedZones'
import trainSound from '../../utils/trainSound'
import zoneName from '../../utils/zoneName'
import zoneScenery from '../../utils/zoneScenery'
import zoneSpan from '../../utils/zoneSpan'
import MapArrival from '../MapArrival'
import MapBuilding from '../MapBuilding'
import MapDecor from '../MapDecor'
import MapLamps from '../MapLamps'
import MapPaths from '../MapPaths'
import MapPlaque from '../MapPlaque'
import MapRiver from '../MapRiver'
import MapSky from '../MapSky'
import MapSquare from '../MapSquare'
import MapStation from '../MapStation'
import MapTrack from '../MapTrack'
import MapTrain from '../MapTrain'
import MapTunnel from '../MapTunnel'
import MapTunnelMask from '../MapTunnelMask'
import MapTunnelPortals from '../MapTunnelPortals'
import './villageMap.css'

export interface VillageMapProps {
  train: TrainStatus
  config: TrainConfig
}

function mapLabel(train: TrainStatus, config: TrainConfig): string {
  if (train.zone === null)
    return 'Village map. The train has not been found yet.'
  const here = `The train is at ${zoneName(config, train.zone)}`
  return train.next_zone === null
    ? `Village map. ${here}.`
    : `Village map. ${here}, heading to ${zoneName(config, train.next_zone)}.`
}

/**
 * The village at night: each zone's building beside its own stretch of track with its name on a
 * hanging board, the stations with gold nameboards and people waiting, gas lamps along the
 * line, the village square in the middle, and the train gliding round. Tall on phones, wide
 * elsewhere.
 */
export default function VillageMap({ train, config }: VillageMapProps) {
  const geometry = useMapGeometry()
  const zoneCount = config.zones.length
  const power = useTrain((state) => state.power.state)
  const celebrating = useStartMoment(train)
  const stop = describeStatus(train, config, power).nextStopZone
  const lightsOn =
    config.lights_function !== null &&
    (train.functions[config.lights_function] ?? false)
  const lost = train.zone === null || train.zone > zoneCount
  const running =
    train.mode === 'timetable' &&
    train.state !== 'stopped' &&
    train.state !== 'stalled'
  const zones = numberedZones(config.zones).map(({ zone, number }) => ({
    zone,
    number,
    kind: buildingFor(zone.name, number),
    center: zoneSpan(number, zoneCount).center,
    scenery: zoneScenery(number, zoneCount, geometry),
    current: train.zone === number,
    next: stop === number && train.zone !== number,
  }))
  const tunnels = zones
    .filter(({ kind }) => kind === 'tunnel')
    .map(({ center }) => center)

  return (
    <figure
      className="village-map"
      data-shape={geometry.vertical ? 'tall' : 'wide'}
      data-running={running ? 'on' : 'off'}
      data-power={isPowered(power) ? undefined : 'off'}
    >
      <svg
        viewBox={`0 0 ${geometry.width} ${geometry.height}`}
        role="img"
        aria-label={mapLabel(train, config)}
      >
        <clipPath id="map-frame">
          <rect width={geometry.width} height={geometry.height} />
        </clipPath>
        <g clipPath="url(#map-frame)">
          <MapSky geometry={geometry} />
          <MapDecor geometry={geometry} />
          <MapPaths
            geometry={geometry}
            to={zones
              .filter(({ zone }) => zone.station)
              .map(({ scenery }) => scenery.platform)}
          />
          {zones
            .filter(({ kind }) => kind === 'bridge')
            .map(({ number, center }) => (
              <MapRiver key={number} fraction={center} geometry={geometry} />
            ))}
          <MapSquare geometry={geometry} />
          <MapLamps zoneCount={zoneCount} geometry={geometry} />
          <MapTrack geometry={geometry} />
          <MapTunnelMask centers={tunnels} geometry={geometry} />
          {tunnels.map((center) => (
            <MapTunnel key={center} center={center} geometry={geometry} />
          ))}
          {zones
            .filter(({ zone }) => zone.station)
            .map(({ number, scenery }) => (
              <MapStation
                key={number}
                {...scenery.platform}
                nextStop={stop === number && train.state !== 'boarding'}
                trainHere={train.zone === number && train.state === 'boarding'}
              />
            ))}
          {zones.map(({ number, kind, scenery, current }) => (
            <MapBuilding
              key={number}
              kind={kind}
              x={scenery.building.x}
              y={scenery.building.y}
              lit={current}
            />
          ))}
          {zones.map(({ zone, number, kind, scenery, current, next }) => (
            <MapPlaque
              key={number}
              name={zone.name}
              {...(kind === 'tunnel'
                ? { ...scenery.building, hanging: false }
                : scenery.plaque)}
              current={current}
              next={next}
              station={zone.station}
            />
          ))}
          {zones
            .filter(({ zone }) => zone.station)
            .map(({ number, scenery }) => (
              <MapArrival
                key={number}
                x={scenery.arrival.x}
                y={scenery.arrival.y}
                active={
                  train.zone === number &&
                  (train.state === 'boarding' || celebrating)
                }
              />
            ))}
          <MapTrain
            config={config}
            geometry={geometry}
            lightsOn={lightsOn}
            moving={isMoving(train)}
            stalled={train.state === 'stalled'}
            masked={tunnels.length > 0}
            pace={Math.min(1, train.speed / Math.max(1, config.speed_limit))}
            sound={
              trainSound(train, config) ?? (celebrating ? 'whistle' : null)
            }
          />
          {tunnels.map((center) => (
            <MapTunnelPortals
              key={center}
              center={center}
              geometry={geometry}
            />
          ))}
          {lost && (
            <g className="map-lost">
              <rect
                x={geometry.centerX - 84}
                y={geometry.centerY - 70}
                width="168"
                height="34"
                rx="17"
              />
              <text x={geometry.centerX} y={geometry.centerY - 52}>
                {train.state === 'locating'
                  ? 'Finding the train…'
                  : 'Start the trains to find it'}
              </text>
            </g>
          )}
        </g>
      </svg>
    </figure>
  )
}
