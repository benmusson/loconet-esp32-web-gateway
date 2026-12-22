/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button } from '@loconet-web-gateway/ui'
import { useState } from 'react'

import useTrain from '../../../../hooks/useTrain'
import newLights from '../../../lights/utils/newLights'
import BuildingSheet from '../../components/BuildingSheet'
import buildingBox from '../../utils/buildingBox'
import { type EditorCamera, toWorld } from '../../utils/editorCamera'
import type { EditorTab, EditorTabInput } from '../../utils/editorTab'
import placeable from '../../utils/placeable'
import useEditorGestures from '../useEditorGestures'
import useVillageEditor from '../useVillageEditor'

/** The buildings tab: the editor's own input, and the building to open on. */
export interface BuildingsTabInput extends EditorTabInput {
  open: number | null
}

/** The buildings tab, and how to add a building in the middle of a view. */
export interface BuildingsTab extends EditorTab {
  addAt: (view: EditorCamera) => number
}

const SMALL = 0
const MIDDLE = 1
const NEW_STYLE = 'cottage'

/**
 * The layout editor's buildings tab. One finger carries a building (its sheet drops low meanwhile) or pans, two
 * fingers zoom, and a tap opens a building's sheet. Every change saves as it is made; a building let go on the track
 * goes back where it was and nothing is saved. Undo takes back the last changes, and a row along the bottom adds a
 * building in view with its name ready.
 * @param input The editor's map, camera and village, and the building to open on.
 */
export default function useBuildingsTab({
  active,
  target,
  container,
  size,
  bars,
  camera,
  draft,
  geometry,
  onCamera,
  say,
  open,
}: BuildingsTabInput): BuildingsTab {
  const editor = useVillageEditor(draft, geometry)
  const connected = useTrain((state) => state.lights?.connected ?? false)
  const [selected, setSelected] = useState<number | null>(open)
  const [detent, setDetent] = useState(MIDDLE)
  const [named, setNamed] = useState<number | null>(null)
  const buildings = editor.buildings ?? []
  const index = buildings.findIndex(({ id }) => id === selected)
  const current = active && index >= 0 ? buildings[index] : null
  const covered = current ? bars.sheet[detent] : bars.bottom

  const addAt = (view: EditorCamera) => {
    const middle = toWorld(view, {
      x: size.width / 2,
      y: (bars.top + size.height - bars.sheet[MIDDLE]) / 2,
    })
    const id = editor.add(NEW_STYLE, middle)
    setSelected(id)
    setNamed(id)
    setDetent(MIDDLE)
    return id
  }

  const carried = useEditorGestures({
    target,
    enabled: active,
    area: { ...size, top: bars.top, bottom: covered },
    camera,
    items: buildings.map((building) => ({
      id: building.id,
      x: building.x,
      y: building.y,
      box: buildingBox(building),
    })),
    onCamera,
    onTap: (id) => {
      setSelected(id)
      setNamed(null)
      if (id !== null && selected === null) setDetent(MIDDLE)
    },
    onCarry: (id) => {
      if (id === selected) setDetent(SMALL)
    },
    onDrop: (spot) => {
      const building = buildings.find(({ id }) => id === spot.id)
      if (!building) return
      setSelected(spot.id)
      if (placeable({ ...building, ...spot }, geometry)) {
        editor.move(spot.id, spot)
      } else {
        say('Buildings can’t stand on the track.')
      }
    },
  })

  return {
    selected: active ? selected : null,
    carried,
    hiddenScenery: null,
    dimTrack: false,
    covered,
    overlay: null,
    addAt,
    tools: current ? null : (
      <>
        <Button
          variant="secondary"
          size="lg"
          icon="rotateCcw"
          disabled={!editor.canUndo}
          onClick={editor.undo}
        >
          Undo
        </Button>
        <Button
          variant="primary"
          size="lg"
          icon="plus"
          onClick={() => addAt(camera)}
        >
          Add a building
        </Button>
      </>
    ),
    sheet: current && (
      <BuildingSheet
        building={current}
        index={index}
        errors={editor.errors}
        findable={
          connected &&
          !editor.unsaved &&
          Object.keys(editor.errors).length === 0
        }
        focusName={named === current.id}
        detents={bars.sheet}
        detent={detent}
        container={container}
        onDetentChange={setDetent}
        onChange={editor.update}
        onEnableLights={(on) =>
          editor.update({
            ...current,
            lights: on ? newLights(buildings) : null,
          })
        }
        onRemove={() => {
          editor.remove(current.id)
          setSelected(null)
        }}
        onDone={() => setSelected(null)}
      />
    ),
  }
}
