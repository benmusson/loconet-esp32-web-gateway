/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone, VillageBuilding } from '@loconet-web-gateway/api'
import { ErrorText } from '@loconet-web-gateway/common'
import { useElementSize } from '@loconet-web-gateway/ui'
import { useCallback, useRef, useState } from 'react'
import { useBlocker } from 'react-router'

import useTrain from '../../../../hooks/useTrain'
import newLights from '../../../lights/utils/newLights'
import LeaveSheet from '../../../shell/components/LeaveSheet'
import useEditorGestures from '../../hooks/useEditorGestures'
import useVillageEditor from '../../hooks/useVillageEditor'
import {
  type EditorCamera,
  startCamera,
  toWorld,
} from '../../utils/editorCamera'
import placeable from '../../utils/placeable'
import { VILLAGE_TRACK } from '../../utils/trackPoint'
import BuildingSheet from '../BuildingSheet'
import EditorBars from '../EditorBars'
import EditorMap from '../EditorMap'
import './villageEditor.css'

export interface VillageEditorProps {
  zones: readonly TrainZone[]
  open: number | null
  onClose: () => void
}

const NOTICE_MS = 2500
const LOOK_ABOVE = 20

/**
 * The village to arrange on the whole screen. One finger carries a building or pans, two fingers zoom, a tap opens a
 * building's sheet, a new building lands in view, and a building let go on the track goes back where it was. Undo
 * takes back the last change; Save sends the village to the gateway. Leaving with changes unsaved asks first.
 */
export default function VillageEditor({
  zones,
  open,
  onClose,
}: VillageEditorProps) {
  const editor = useVillageEditor()
  const lights = useTrain((state) => state.lights)
  const target = useRef<HTMLDivElement | null>(null)
  const [measure, size] = useElementSize<HTMLDivElement>()
  const frame = useCallback(
    (element: HTMLDivElement | null) => {
      target.current = element
      measure(element)
    },
    [measure]
  )
  const [camera, setCamera] = useState<EditorCamera | null>(null)
  const [selected, setSelected] = useState<number | null>(open)
  const [sheet, setSheet] = useState(open !== null)
  const [notice, setNotice] = useState<string | null>(null)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const buildings = editor.buildings ?? []
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      editor.dirty && currentLocation.pathname !== nextLocation.pathname
  )
  const shownLast = useRef<VillageBuilding | null>(null)

  if (camera === null && size.width > 0 && editor.buildings) {
    const first = buildings.find(({ id }) => id === open)
    setCamera(
      startCamera(size, first && { x: first.x, y: first.y - LOOK_ABOVE })
    )
  }

  const say = (text: string) => {
    setNotice(text)
    clearTimeout(noticeTimer.current)
    noticeTimer.current = setTimeout(() => setNotice(null), NOTICE_MS)
  }

  const carried = useEditorGestures({
    target,
    size,
    camera: camera ?? { x: 0, y: 0, scale: 1 },
    buildings,
    onCamera: setCamera,
    onTap: (id) => {
      setSelected(id)
      setSheet(id !== null)
    },
    onDrop: (spot) => {
      const building = buildings.find(({ id }) => id === spot.id)
      if (!building) return
      setSelected(spot.id)
      if (placeable({ ...building, ...spot }, VILLAGE_TRACK)) {
        editor.move(spot.id, spot)
      } else {
        say('Buildings can’t stand on the track.')
      }
    },
  })

  const shown = carried
    ? buildings.map((building) =>
        building.id === carried.id
          ? { ...building, x: carried.x, y: carried.y }
          : building
      )
    : buildings
  const blocked =
    carried !== null &&
    !placeable(
      shown.find(({ id }) => id === carried.id) ?? buildings[0],
      VILLAGE_TRACK
    )
  const index = buildings.findIndex(({ id }) => id === selected)
  const current = sheet && index >= 0 ? buildings[index] : null
  if (current) shownLast.current = current
  const savedLights = editor.saved && !editor.dirty
  const findable =
    savedLights && (lights?.connected ?? false) && current?.lights !== null

  const add = () => {
    if (!camera) return
    const middle = toWorld(camera, { x: size.width / 2, y: size.height / 2 })
    const id = editor.add('cottage', middle)
    setSelected(id)
    say('Drag it into place. Tap it to change it.')
  }
  const save = async () => {
    if (await editor.save()) setSavedAt(Date.now())
  }

  return (
    <div className="village-editor">
      <div ref={frame} className="village-editor-canvas">
        {camera && (
          <EditorMap
            zones={zones}
            buildings={buildings}
            shown={shown}
            camera={camera}
            selected={selected}
            blocked={blocked}
            carried={carried?.id ?? null}
          />
        )}
      </div>
      <EditorBars
        dirty={editor.dirty}
        saved={editor.saved}
        saving={editor.saving}
        savedAt={savedAt}
        wrong={Object.keys(editor.errors).length > 0}
        canUndo={editor.canUndo}
        notice={
          notice ?? (blocked ? 'Buildings can’t stand on the track.' : null)
        }
        error={<ErrorText error={editor.saveError} />}
        onClose={onClose}
        onSave={save}
        onUndo={editor.undo}
        onAdd={add}
      />
      <BuildingSheet
        building={current ?? (sheet ? shownLast.current : null)}
        index={index}
        errors={editor.errors}
        findable={findable}
        onChange={editor.update}
        onLights={(on) => {
          if (!current) return
          editor.update({
            ...current,
            lights: on ? newLights(buildings) : null,
          })
        }}
        onRemove={() => {
          if (!current) return
          editor.remove(current.id)
          setSheet(false)
          setSelected(null)
        }}
        onClose={() => setSheet(false)}
      />
      <LeaveSheet
        open={blocker.state === 'blocked'}
        busy={editor.saving}
        onSave={async () => {
          if (await editor.save()) blocker.proceed?.()
          else blocker.reset?.()
        }}
        onDiscard={() => blocker.proceed?.()}
        onStay={() => blocker.reset?.()}
      />
    </div>
  )
}
