/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'
import { useElementSize, useSafeArea } from '@loconet-web-gateway/ui'
import { useCallback, useRef, useState } from 'react'

import useTrain from '../../../../hooks/useTrain'
import newLights from '../../../lights/utils/newLights'
import useEditorGestures from '../../hooks/useEditorGestures'
import useVillageEditor from '../../hooks/useVillageEditor'
import {
  type EditorCamera,
  startCamera,
  toWorld,
} from '../../utils/editorCamera'
import placeable from '../../utils/placeable'
import { VILLAGE_TRACK } from '../../utils/trackPoint'
import villageEditorBars from '../../utils/villageEditorBars'
import BuildingSheet from '../BuildingSheet'
import EditorBars from '../EditorBars'
import EditorMap from '../EditorMap'
import './villageEditor.css'

export interface VillageEditorProps {
  zones: readonly TrainZone[]
  open: number | 'new' | null
  onClose: () => void
  onAdded: (id: number) => void
}

const NOTICE_MS = 2500
const LOOK_ABOVE = 20
const SMALL = 0
const MIDDLE = 1
const NEW_STYLE = 'cottage'

/**
 * The village's one building editor: the map on the whole screen with the picked building's sheet below it. One
 * finger carries a building (the sheet drops low meanwhile) or pans, two fingers zoom, and a tap opens a building's
 * sheet. Opened on a building, the map centres on it with its sheet half open; opened for a new one, it adds one in
 * view with its name ready. Every change saves as it is made; a building let go on the track goes back where it was
 * and nothing is saved. Undo takes back the last changes.
 */
export default function VillageEditor({
  zones,
  open,
  onClose,
  onAdded,
}: VillageEditorProps) {
  const editor = useVillageEditor()
  const connected = useTrain((state) => state.lights?.connected ?? false)
  const safe = useSafeArea()
  const [root, setRoot] = useState<HTMLDivElement | null>(null)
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
  const [selected, setSelected] = useState<number | null>(
    typeof open === 'number' ? open : null
  )
  const [detent, setDetent] = useState(MIDDLE)
  const [named, setNamed] = useState<number | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const buildings = editor.buildings ?? []
  const index = buildings.findIndex(({ id }) => id === selected)
  const current = index >= 0 ? buildings[index] : null
  const bars = villageEditorBars(safe, size.height)
  const covered = {
    top: bars.top,
    bottom: current ? bars.sheet[detent] : bars.bottom,
  }

  const say = (text: string) => {
    setNotice(text)
    clearTimeout(noticeTimer.current)
    noticeTimer.current = setTimeout(() => setNotice(null), NOTICE_MS)
  }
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

  if (camera === null && size.width > 0 && editor.buildings) {
    const first = buildings.find(({ id }) => id === open)
    const at = first && { x: first.x, y: first.y - LOOK_ABOVE }
    const view = startCamera(size, at, {
      top: bars.top,
      bottom: first ? bars.sheet[MIDDLE] : bars.bottom,
    })
    setCamera(view)
    if (open === 'new') onAdded(addAt(view))
  }

  const carried = useEditorGestures({
    target,
    area: { ...size, ...covered },
    camera: camera ?? { x: 0, y: 0, scale: 1 },
    buildings,
    onCamera: setCamera,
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
      if (placeable({ ...building, ...spot }, VILLAGE_TRACK)) {
        editor.move(spot.id, spot)
      } else {
        say('Buildings can’t stand on the track.')
      }
    },
  })

  return (
    <div ref={setRoot} className="village-editor">
      <div ref={frame} className="village-editor-canvas">
        {camera && (
          <EditorMap
            zones={zones}
            buildings={buildings}
            camera={camera}
            selected={selected}
            carried={carried}
          />
        )}
      </div>
      <EditorBars
        canUndo={editor.canUndo}
        notice={notice}
        tools={current === null}
        onBack={onClose}
        onUndo={editor.undo}
        onAdd={() => camera && addAt(camera)}
      />
      {current && (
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
          container={root}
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
      )}
    </div>
  )
}
