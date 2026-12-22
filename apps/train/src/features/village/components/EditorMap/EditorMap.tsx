/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  TrainZone,
  VillageBuilding,
  VillageScenery,
} from '@loconet-web-gateway/api'
import { type ReactNode, useMemo } from 'react'
import type { Carried } from '../../hooks/useEditorGestures'
import useVillageLayout from '../../hooks/useVillageLayout'
import buildingBox from '../../utils/buildingBox'
import buildingsOnTrack from '../../utils/buildingsOnTrack'
import type { EditorCamera } from '../../utils/editorCamera'
import type { MapBox } from '../../utils/mapBox'
import scenerySprites from '../../utils/scenerySprites'
import type { TrackGeometry } from '../../utils/trackPoint'
import MapGround from '../MapGround'
import MapSky from '../MapSky'
import MapStyledBuilding from '../MapStyledBuilding'
import MapTrack from '../MapTrack'
import MapVillage from '../MapVillage'
import '../VillageMap/villageMap.css'
import './editorMap.css'

export interface EditorMapProps {
  zones: readonly TrainZone[]
  buildings: readonly VillageBuilding[]
  scenery: readonly VillageScenery[]
  hiddenScenery: number | null
  geometry: TrackGeometry
  camera: EditorCamera
  selected: number | null
  carried: Carried | null
  dimTrack: boolean
  overlay: ReactNode
}

const NO_LIGHTS = new Map<number, boolean>()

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

/**
 * The village to lay out, seen from above like the home map: the track, the trees and the zones' own buildings laid
 * out round the village's buildings where they were last put down, the one picked outlined, and what the open tab
 * draws on top, the track standing back while a new one is built. Buildings left standing on the track are outlined
 * in red until they are moved. A building being carried stays faint where it was and follows the finger on top of everything, so the
 * rest of the drawing holds still.
 */
export default function EditorMap({
  zones,
  buildings,
  scenery,
  hiddenScenery,
  geometry,
  camera,
  selected,
  carried,
  dimTrack,
  overlay,
}: EditorMapProps) {
  const layout = useVillageLayout(zones, geometry, 1, buildings, scenery)
  const sprites = useMemo(
    () =>
      scenerySprites(
        scenery.filter((_, index) => index !== hiddenScenery),
        []
      ),
    [scenery, hiddenScenery]
  )
  const lifted = carried?.id ?? null
  const ghost = buildings.find(({ id }) => id === lifted) ?? null
  const drawing = useMemo(
    () => (
      <>
        <MapSky geometry={geometry} />
        <MapGround />
        <g className="editor-track" data-dim={dimTrack || undefined}>
          <MapTrack geometry={geometry} />
        </g>
        <MapVillage
          sprites={sprites}
          houses={buildings.filter(({ id }) => id !== lifted)}
          buildings={layout.zones.map(({ number, kind, scenery }) => ({
            number,
            kind,
            ...scenery.building,
            lit: false,
          }))}
          lamps={layout.lamps}
          lights={NO_LIGHTS}
        />
      </>
    ),
    [layout, sprites, buildings, lifted, geometry, dimTrack]
  )
  const picked = buildings.find(({ id }) => id === selected && id !== lifted)
  const stranded = buildingsOnTrack(
    buildings.filter(({ id }) => id !== lifted),
    geometry
  )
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
          {overlay}
          {stranded.map((building) => (
            <Outline
              key={building.id}
              box={buildingBox(building)}
              kind="stranded"
            />
          ))}
          {picked && <Outline box={buildingBox(picked)} kind="selected" />}
          {ghost && carried && (
            <>
              <g className="editor-ghost">
                <MapStyledBuilding building={ghost} />
              </g>
              <MapStyledBuilding building={{ ...ghost, ...carried }} />
              <Outline
                box={buildingBox({ ...ghost, ...carried })}
                kind="carried"
              />
            </>
          )}
        </svg>
      </div>
    </div>
  )
}
