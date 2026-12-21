/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'
import { zoneName } from '@loconet-web-gateway/common'
import {
  REDUCED_MOTION_QUERY,
  useElementSize,
  useInView,
  useMediaQuery,
} from '@loconet-web-gateway/ui'
import { useCallback, useRef } from 'react'

import useTrain from '../../../../hooks/useTrain'
import describeStatus from '../../../../utils/describeStatus'
import isPowered from '../../../../utils/isPowered'
import isTimetableRunning from '../../../../utils/isTimetableRunning'
import numberedZones from '../../../../utils/numberedZones'
import useMapFocus from '../../hooks/useMapFocus'
import useMapGeometry from '../../hooks/useMapGeometry'
import usePageVisible from '../../hooks/usePageVisible'
import useStartMoment from '../../hooks/useStartMoment'
import useViewBoxFit from '../../hooks/useViewBoxFit'
import buildingFor from '../../utils/buildingFor'
import isMoving from '../../utils/isMoving'
import mapCamera, { type Insets, type Rect } from '../../utils/mapCamera'
import trainSound from '../../utils/trainSound'
import zoneScenery from '../../utils/zoneScenery'
import zoneSpan from '../../utils/zoneSpan'
import MapArrival from '../MapArrival'
import MapBuilding from '../MapBuilding'
import MapDecor from '../MapDecor'
import MapLamps from '../MapLamps'
import MapLife from '../MapLife'
import MapPaths from '../MapPaths'
import MapPlaque from '../MapPlaque'
import MapRiver from '../MapRiver'
import MapSky from '../MapSky'
import MapSquare from '../MapSquare'
import MapStation from '../MapStation'
import MapTopLayer from '../MapTopLayer'
import MapTrack from '../MapTrack'
import MapTrain from '../MapTrain'
import MapTunnel from '../MapTunnel'
import './villageMap.css'

export interface VillageMapProps {
  train: TrainStatus
  config: TrainConfig
  insets: Insets
}

function viewBoxText({ x, y, width, height }: Rect): string {
  return [x, y, width, height].map((value) => value.toFixed(1)).join(' ')
}

function mapLabel(train: TrainStatus, config: TrainConfig): string {
  if (train.zone === null)
    return 'Village map. The train has not been found yet.'
  const here = `The train is at ${zoneName(config.zones, train.zone)}`
  return train.next_zone === null
    ? `Village map. ${here}.`
    : `Village map. ${here}, heading to ${zoneName(config.zones, train.next_zone)}.`
}

/**
 * The village at night: each zone's building beside its own stretch of track with its name on a
 * hanging board, the stations with gold nameboards and people waiting, gas lamps along the
 * line, the village square in the middle, snow falling, and the train gliding round. Tall on
 * phones, wide elsewhere. The village is drawn once; the train and what moves in the village run
 * on the compositor over it, and everything holds still while the map is off screen or the page
 * is hidden.
 */
export default function VillageMap({ train, config, insets }: VillageMapProps) {
  const geometry = useMapGeometry()
  const drawing = useRef<SVGSVGElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const focusGroup = useRef<SVGGElement>(null)
  const [watch, inView] = useInView<HTMLElement>()
  const [measure, box] = useElementSize<HTMLElement>()
  const frame = useCallback(
    (element: HTMLElement | null) => {
      watch(element)
      measure(element)
    },
    [watch, measure]
  )
  const visible = usePageVisible()
  const active = inView && visible
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY)
  const zoneCount = config.zones.length
  const focus = useMapFocus(
    focusGroup,
    geometry,
    `${geometry.vertical}:${config.zones.map((zone) => zone.name).join('|')}`
  )
  const view =
    box.width > 0 && box.height > 0
      ? mapCamera(box, insets, focus)
      : { x: 0, y: 0, width: geometry.width, height: geometry.height }
  useViewBoxFit(drawing, layer, view)
  const power = useTrain((state) => state.power.state)
  const celebrating = useStartMoment(train)
  const stop = describeStatus(train, config, power).nextStopZone
  const lightsOn =
    config.lights_function !== null &&
    (train.functions[config.lights_function] ?? false)
  const lost = train.zone === null || train.zone > zoneCount
  const running = isTimetableRunning(train)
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
      ref={frame}
      className="village-map"
      data-shape={geometry.vertical ? 'tall' : 'wide'}
      data-running={running ? 'on' : 'off'}
      data-power={isPowered(power) ? undefined : 'off'}
    >
      <svg
        ref={drawing}
        className="map-drawing"
        viewBox={viewBoxText(view)}
        role="img"
        aria-label={mapLabel(train, config)}
      >
        <g>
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
          <g ref={focusGroup}>
            <MapTrack geometry={geometry} />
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
                  trainHere={
                    train.zone === number && train.state === 'boarding'
                  }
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
          </g>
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
        </g>
      </svg>
      <div
        ref={layer}
        className="map-layer"
        style={{ width: geometry.width, height: geometry.height }}
        aria-hidden
      >
        <MapLife
          geometry={geometry}
          zones={zones.map(({ number, kind, scenery }) => ({
            number,
            kind,
            building: scenery.building,
            platform: scenery.platform,
          }))}
          nextStop={train.state === 'boarding' ? null : stop}
          active={active}
          reduced={reduced}
        />
        <MapTrain
          config={config}
          geometry={geometry}
          tunnels={tunnels}
          lightsOn={lightsOn}
          moving={isMoving(train)}
          stalled={train.state === 'stalled'}
          pace={Math.min(1, train.speed / Math.max(1, config.speed_limit))}
          sound={trainSound(train, config) ?? (celebrating ? 'whistle' : null)}
          reduced={reduced}
          active={active}
        />
      </div>
      <MapTopLayer
        geometry={geometry}
        viewBox={viewBoxText(view)}
        tunnels={tunnels}
        lost={
          lost ? (train.state === 'locating' ? 'locating' : 'stopped') : null
        }
      />
    </figure>
  )
}
