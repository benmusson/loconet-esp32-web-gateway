/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone, VillageBuilding } from '@loconet-web-gateway/api'
import { useMemo } from 'react'

import useVillageLayout from '../../hooks/useVillageLayout'
import buildingBox from '../../utils/buildingBox'
import type { EditorCamera } from '../../utils/editorCamera'
import type { MapBox } from '../../utils/mapBox'
import { VILLAGE_TRACK as geometry } from '../../utils/trackPoint'
import MapGround from '../MapGround'
import MapSky from '../MapSky'
import MapTrack from '../MapTrack'
import MapVillage from '../MapVillage'
import '../VillageMap/villageMap.css'
import './editorMap.css'

export interface EditorMapProps {
  zones: readonly TrainZone[]
  buildings: readonly VillageBuilding[]
  shown: readonly VillageBuilding[]
  camera: EditorCamera
  selected: number | null
  blocked: boolean
  carried: number | null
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
 * The village to arrange, seen from above like the home map: the track, the trees and the zones' own buildings laid
 * out round the village's buildings where they were last put down, and the buildings as they are now, the one picked
 * outlined and one carried onto the track outlined in red.
 */
export default function EditorMap({
  zones,
  buildings,
  shown,
  camera,
  selected,
  blocked,
  carried,
}: EditorMapProps) {
  const layout = useVillageLayout(zones, geometry, 1, buildings)
  const drawing = useMemo(
    () => (
      <>
        <MapSky geometry={geometry} />
        <MapGround />
        <MapTrack geometry={geometry} />
        <MapVillage
          sprites={layout.sprites}
          houses={shown}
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
    [layout, shown]
  )
  const marked = shown.flatMap((building) => {
    if (building.id === carried) {
      return [{ building, kind: blocked ? 'blocked' : 'carried' }]
    }
    return building.id === selected ? [{ building, kind: 'selected' }] : []
  })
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
          {marked.map(({ building, kind }) => (
            <Outline
              key={building.id}
              box={buildingBox(building)}
              kind={kind}
            />
          ))}
        </svg>
      </div>
    </div>
  )
}
