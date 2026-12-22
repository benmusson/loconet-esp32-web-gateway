/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone, VillageConfig } from '@loconet-web-gateway/api'
import { type ReactNode, useMemo } from 'react'

import MapPieces from '../../../track/components/MapPieces'
import useVillageLayout from '../../hooks/useVillageLayout'
import buildingBox from '../../utils/buildingBox'
import buildingsOnTrack from '../../utils/buildingsOnTrack'
import type { EditorCamera } from '../../utils/editorCamera'
import type { LayoutPick } from '../../utils/layoutHit'
import type { MapBox } from '../../utils/mapBox'
import sceneryBox from '../../utils/sceneryBox'
import sceneryOnTrack from '../../utils/sceneryOnTrack'
import scenerySprites from '../../utils/scenerySprites'
import type { TrackGeometry } from '../../utils/trackPoint'
import { PLAN_HEIGHT, PLAN_WIDTH } from '../../utils/villagePlan'
import MapGround from '../MapGround'
import MapSky from '../MapSky'
import MapVillage from '../MapVillage'
import '../VillageMap/villageMap.css'
import './editorMap.css'

export interface EditorMapProps {
  zones: readonly TrainZone[]
  layout: VillageConfig
  geometry: TrackGeometry
  camera: EditorCamera
  picked: LayoutPick | null
  overlay: ReactNode
}

const NO_LIGHTS = new Map<number, boolean>()
const FAR = 100_000
const BEYOND = `M${-FAR} ${-FAR}H${FAR}V${FAR}H${-FAR}Z M0 0H${PLAN_WIDTH}V${PLAN_HEIGHT}H0Z`

function Outline({ box, kind }: { box: MapBox; kind: string }) {
  return (
    <rect
      className="editor-outline"
      data-kind={kind}
      x={box.x - box.halfWidth - 2}
      y={box.y - box.halfHeight - 2}
      width={box.halfWidth * 2 + 4}
      height={box.halfHeight * 2 + 4}
      rx="3"
    />
  )
}

function pickedBox(layout: VillageConfig, picked: LayoutPick | null) {
  if (picked?.kind === 'building') {
    const building = layout.buildings.find(({ id }) => id === picked.id)
    return building ? buildingBox(building) : null
  }
  if (picked?.kind === 'scenery') {
    const piece = layout.scenery[picked.index]
    return piece ? sceneryBox(piece) : null
  }
  return null
}

/**
 * The village to lay out, seen from above like the home map: every piece of track where it lies, the trees and the
 * zones' own buildings laid out round the village's buildings and scenery where they were put down, and what the
 * editor draws on top. Buildings and scenery left standing on the track are outlined in red until they are moved,
 * and the building or piece of scenery picked is outlined. Beyond the edge of the plan, where nothing can be kept, the
 * map is shaded.
 */
export default function EditorMap({
  zones,
  layout,
  geometry,
  camera,
  picked,
  overlay,
}: EditorMapProps) {
  const { buildings, scenery } = layout
  const villageLayout = useVillageLayout(zones, geometry, 1, buildings, scenery)
  const sprites = useMemo(() => scenerySprites(scenery, []), [scenery])
  const drawing = useMemo(
    () => (
      <>
        <MapSky geometry={geometry} />
        <MapGround />
        <MapPieces pieces={layout.track.pieces} />
        <MapVillage
          sprites={sprites}
          houses={buildings}
          buildings={villageLayout.zones.map(({ number, kind, scenery }) => ({
            number,
            kind,
            ...scenery.building,
            lit: false,
          }))}
          lamps={villageLayout.lamps}
          lights={NO_LIGHTS}
        />
      </>
    ),
    [villageLayout, sprites, buildings, geometry, layout.track.pieces]
  )
  const box = pickedBox(layout, picked)
  return (
    <div className="village-map editor-map">
      <div
        className="editor-world"
        style={{
          transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`,
        }}
      >
        <svg
          className="editor-drawing"
          viewBox={`0 0 ${geometry.width} ${geometry.height}`}
          width={geometry.width}
          height={geometry.height}
          aria-hidden
        >
          {drawing}
          <path className="editor-beyond" d={BEYOND} fillRule="evenodd" />
          <rect
            className="editor-edge"
            width={geometry.width}
            height={geometry.height}
          />
          {overlay}
          {buildingsOnTrack(buildings, geometry).map((building) => (
            <Outline
              key={building.id}
              box={buildingBox(building)}
              kind="stranded"
            />
          ))}
          {sceneryOnTrack(scenery, geometry).map((index) => (
            <Outline
              key={`scenery-${index}`}
              box={sceneryBox(scenery[index])}
              kind="stranded"
            />
          ))}
          {box && <Outline box={box} kind="selected" />}
        </svg>
      </div>
    </div>
  )
}
