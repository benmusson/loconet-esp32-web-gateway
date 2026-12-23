/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  TrainConfig,
  TrainStatus,
  VillageBuilding,
  VillageScenery,
} from '@loconet-web-gateway/api'
import { lightsFunction, zoneName } from '@loconet-web-gateway/common'
import {
  REDUCED_MOTION_QUERY,
  useElementSize,
  useInView,
  useMediaQuery,
} from '@loconet-web-gateway/ui'
import { type CSSProperties, useCallback, useMemo, useRef } from 'react'

import useTrain from '../../../../hooks/useTrain'
import describeStatus from '../../../../utils/describeStatus'
import isPowered from '../../../../utils/isPowered'
import isTimetableRunning from '../../../../utils/isTimetableRunning'
import useVillageLights from '../../../lights/hooks/useVillageLights'
import useTrackGeometry from '../../../track/hooks/useTrackGeometry'
import useHouseTaps from '../../hooks/useHouseTaps'
import useMapCamera from '../../hooks/useMapCamera'
import useMapFocus from '../../hooks/useMapFocus'
import usePageVisible from '../../hooks/usePageVisible'
import useStartMoment from '../../hooks/useStartMoment'
import useViewBoxFit from '../../hooks/useViewBoxFit'
import useVillageBuildings from '../../hooks/useVillageBuildings'
import useVillageLayout from '../../hooks/useVillageLayout'
import useVillageScenery from '../../hooks/useVillageScenery'
import cameraRig, { type CameraRig } from '../../utils/cameraRig'
import isDriving from '../../utils/isDriving'
import litHouses from '../../utils/litHouses'
import mapCamera, { type Insets, type Rect } from '../../utils/mapCamera'
import { MOST_SIGN_BOOST } from '../../utils/signRoom'
import trackFocus, { unionRect } from '../../utils/trackFocus'
import trainSound from '../../utils/trainSound'
import MapArrival from '../MapArrival'
import MapGround from '../MapGround'
import MapHouseLights from '../MapHouseLights'
import MapHouseTaps from '../MapHouseTaps'
import MapLabels, { type LabelPart } from '../MapLabels'
import MapLife from '../MapLife'
import MapRiver from '../MapRiver'
import MapSky from '../MapSky'
import MapStation from '../MapStation'
import MapTopLayer from '../MapTopLayer'
import MapTrack from '../MapTrack'
import MapTrain from '../MapTrain'
import MapVillage from '../MapVillage'
import './villageMap.css'

export interface VillageMapProps {
  train: TrainStatus
  config: TrainConfig
  insets: Insets
}

const NO_BUILDINGS: VillageBuilding[] = []
const NO_SCENERY: VillageScenery[] = []
const SMALL_SCREEN = '(max-width: 699px)'
const HIGH_ON_SMALL_SCREEN = 0.3
const LEGIBLE_SIGN_PX = 12
const SIGN_LETTERS_PX = 13

function signBoost(rig: CameraRig | null): number {
  if (!rig) return 1
  const boost = LEGIBLE_SIGN_PX / (SIGN_LETTERS_PX * rig.scale)
  return Math.min(MOST_SIGN_BOOST, Math.max(1, boost))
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
 * The village at night, drawn like the real layout along the bay window: one loop with a long
 * straight at the back, rows of lit shops and houses, snowy rocks at both ends and the skating
 * pond at the front left. Each zone has its own building and nameplate beside its stretch of
 * track, each station its platform, house and running-in board, gas lamps stand where zones
 * meet, snow falls and the train glides round. Where the whole layout fits only small, as on a
 * phone, it sits high on the screen showing just the station boards, made larger, and the view
 * moves in and rides along with the train while it runs, every name showing. The village's buildings stand where
 * they were arranged; those with real lights glow while lit, and while the village is lit a tap near one switches
 * it, or moves in first when several are that near. The village is
 * drawn once; the train and what moves in the village run on the compositor over it, and
 * everything holds still while the map is off screen or the page is hidden.
 */
export default function VillageMap({ train, config, insets }: VillageMapProps) {
  const small = useMediaQuery(SMALL_SCREEN)
  const { buildings } = useVillageBuildings()
  const geometry = useTrackGeometry()
  const scenery = useVillageScenery() ?? NO_SCENERY
  const layout = useVillageLayout(
    config.zones,
    geometry,
    1,
    buildings ?? NO_BUILDINGS,
    scenery
  )
  const drawing = useRef<SVGSVGElement>(null)
  const camera = useRef<HTMLDivElement>(null)
  const labels = useRef<LabelPart[]>([])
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
  const measured = useMapFocus(
    focusGroup,
    geometry,
    `${geometry.length}|${config.zones.map((zone) => `${zone.name}${zone.station}`).join('|')}`
  )
  const focus = useMemo(
    () => unionRect(measured, trackFocus(geometry, layout.zones)),
    [measured, geometry, layout.zones]
  )
  const view =
    box.width > 0 && box.height > 0
      ? mapCamera(box, insets, focus, small ? HIGH_ON_SMALL_SCREEN : 0.5)
      : { x: 0, y: 0, width: geometry.width, height: geometry.height }
  useViewBoxFit(drawing, layer, view)
  const rigText = JSON.stringify(
    box.width > 0 ? cameraRig(box, insets, focus, view) : null
  )
  const rig = useMemo<CameraRig | null>(() => JSON.parse(rigText), [rigText])
  const power = useTrain((state) => state.power.state)
  const celebrating = useStartMoment(train)
  const stop = describeStatus(train, config, power).nextStopZone
  const lights = lightsFunction(config.train)
  const lightsOn = lights !== null && (train.functions[lights] ?? false)
  const lost = train.zone === null || train.zone > config.zones.length
  const running = isTimetableRunning(train)
  const follow = running || isDriving(train) || train.state === 'stalled'
  const overview = rig !== null && (reduced || !follow)
  useMapCamera({
    element: camera,
    labels,
    rig,
    follow,
    config,
    geometry,
    reduced,
    active,
  })
  const zones = layout.zones.map((laid) => ({
    ...laid,
    current: train.zone === laid.number,
    next: stop === laid.number && train.zone !== laid.number,
  }))
  const stations = zones.filter(({ zone }) => zone.station)
  const village = useVillageLights()
  const lit = litHouses(village, buildings ?? NO_BUILDINGS)
  const tap = useHouseTaps({
    houses: lit.houses,
    layer,
    camera,
    box,
    insets,
    closer: rig !== null && !follow && !reduced,
    reduced,
    onSwitch: village.switchHouse,
  })
  const christmasTree = layout.sprites.find(
    ({ kind }) => kind === 'christmasTree'
  )

  return (
    <figure
      ref={frame}
      className="village-map"
      data-view={overview ? 'overview' : 'close'}
      style={{ '--map-sign-boost': signBoost(rig) } as CSSProperties}
      data-running={running ? 'on' : 'off'}
      data-power={isPowered(power) ? undefined : 'off'}
    >
      <div ref={camera} className="map-camera">
        <svg
          ref={drawing}
          className="map-drawing"
          viewBox={viewBoxText(view)}
          role="img"
          aria-label={mapLabel(train, config)}
        >
          <g>
            <MapSky geometry={geometry} />
            <MapGround />
            {zones
              .filter(({ kind }) => kind === 'bridge')
              .map(({ number, span }) => (
                <MapRiver
                  key={number}
                  fraction={span.center}
                  geometry={geometry}
                />
              ))}
            <g ref={focusGroup}>
              <MapTrack geometry={geometry} />
              {stations.map(({ number, scenery }) => (
                <MapStation
                  key={number}
                  {...scenery.platform}
                  nextStop={stop === number && train.state !== 'boarding'}
                  trainHere={
                    train.zone === number && train.state === 'boarding'
                  }
                />
              ))}
              {buildings && (
                <MapVillage
                  sprites={layout.sprites}
                  houses={buildings}
                  buildings={zones.map(
                    ({ number, kind, scenery, current }) => ({
                      number,
                      kind,
                      ...scenery.building,
                      lit: current,
                    })
                  )}
                  lamps={layout.lamps}
                  lights={lit.byBuilding}
                />
              )}
              {zones.map(({ number, scenery: { taken } }) => (
                <rect
                  key={number}
                  className="map-room"
                  x={taken[0].x - taken[0].halfWidth}
                  y={taken[0].y - taken[0].halfHeight}
                  width={taken[0].halfWidth * 2}
                  height={taken[0].halfHeight * 2}
                />
              ))}
            </g>
          </g>
        </svg>
        <div
          ref={layer}
          className="map-layer"
          style={{ width: geometry.width, height: geometry.height }}
        >
          <div className="map-layer-art" aria-hidden>
            <MapLife
              geometry={geometry}
              zones={zones.map(({ number, kind, scenery }) => ({
                number,
                kind,
                building: scenery.building,
                platform: scenery.platform,
              }))}
              tree={christmasTree ?? null}
              nextStop={train.state === 'boarding' ? null : stop}
              active={active}
              reduced={reduced}
            />
            <MapLabels zones={zones} parts={labels} />
            {stations.map(({ number, scenery }) => (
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
              moving={isDriving(train)}
              stalled={train.state === 'stalled'}
              pace={Math.min(
                1,
                train.speed / Math.max(1, config.train.speed_limit)
              )}
              sound={
                trainSound(train, config) ?? (celebrating ? 'whistle' : null)
              }
              reduced={reduced}
              active={active}
            />
          </div>
          <MapHouseLights
            houses={lit.houses}
            switchable={village.on}
            reduced={reduced}
            onSwitch={village.switchHouse}
          />
        </div>
        <MapTopLayer
          geometry={geometry}
          viewBox={viewBoxText(view)}
          lost={
            lost ? (train.state === 'locating' ? 'locating' : 'stopped') : null
          }
        />
      </div>
      {village.on && lit.houses.length > 0 && <MapHouseTaps onTap={tap} />}
    </figure>
  )
}
