/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'
import { useElementSize, useSafeArea } from '@loconet-web-gateway/ui'
import { useCallback, useRef, useState } from 'react'

import useTrackGeometry from '../../../track/hooks/useTrackGeometry'
import useTrackTab from '../../../track/hooks/useTrackTab'
import useBuildingsTab from '../../hooks/useBuildingsTab'
import useSceneryTab from '../../hooks/useSceneryTab'
import useVillageDraft from '../../hooks/useVillageDraft'
import {
  clampCamera,
  type EditorCamera,
  startCamera,
} from '../../utils/editorCamera'
import villageEditorBars from '../../utils/villageEditorBars'
import EditorBars, { type LayoutTab } from '../EditorBars'
import EditorMap from '../EditorMap'
import './layoutEditor.css'

export interface LayoutEditorProps {
  zones: readonly TrainZone[]
  tab: LayoutTab
  open: number | 'new' | null
  onTab: (tab: LayoutTab) => void
  onClose: () => void
  onAdded: (id: number) => void
  onZones: (zones: TrainZone[]) => void
  onHold: (discard: (() => void) | null) => void
}

const NOTICE_MS = 2500
const LOOK_ABOVE = 20
const MIDDLE = 1

/**
 * The village's one map editor: the map on the whole screen with Track, Buildings and Scenery tabs over it, both working on
 * the same map and camera, each with its own sheet below. Opened on the track, the whole loop shows; opened on a
 * building, the map centres on it with its sheet half open; opened for a new one, it adds one in view with its name
 * ready. Every change saves as it is made. A tab's notices show only on that tab.
 */
export default function LayoutEditor({
  zones,
  tab,
  open,
  onTab,
  onClose,
  onAdded,
  onZones,
  onHold,
}: LayoutEditorProps) {
  const draft = useVillageDraft()
  const geometry = useTrackGeometry(draft.value?.track)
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
  const [notice, setNotice] = useState<{
    text: string
    tab: LayoutTab
  } | null>(null)
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const bars = villageEditorBars(safe, size.height)
  const say = (text: string) => {
    setNotice({ text, tab })
    clearTimeout(noticeTimer.current)
    noticeTimer.current = setTimeout(() => setNotice(null), NOTICE_MS)
  }
  const shared = {
    target,
    container: root,
    size,
    bars,
    camera: camera ?? { x: 0, y: 0, scale: 1 },
    draft,
    geometry,
    onCamera: setCamera,
    say,
  }
  const buildingsTab = useBuildingsTab({
    ...shared,
    active: tab === 'buildings',
    open: typeof open === 'number' ? open : null,
  })
  const trackTab = useTrackTab({
    ...shared,
    active: tab === 'track',
    zones,
    onZones,
    onHold,
  })
  const sceneryTab = useSceneryTab({ ...shared, active: tab === 'scenery' })
  const shown =
    tab === 'track' ? trackTab : tab === 'scenery' ? sceneryTab : buildingsTab

  const buildings = draft.value?.buildings ?? null
  if (camera === null && size.width > 0 && buildings) {
    const first = buildings.find(({ id }) => id === open)
    const at = first && { x: first.x, y: first.y - LOOK_ABOVE }
    const view =
      tab === 'track'
        ? clampCamera({ x: 0, y: 0, scale: 0 }, size)
        : startCamera(size, at, {
            top: bars.top,
            bottom: first ? bars.sheet[MIDDLE] : bars.bottom,
          })
    setCamera(view)
    if (open === 'new') onAdded(buildingsTab.addAt(view))
  }

  return (
    <div ref={setRoot} className="village-editor">
      <div ref={frame} className="village-editor-canvas">
        {camera && (
          <EditorMap
            zones={zones}
            buildings={buildings ?? []}
            scenery={draft.value?.scenery ?? []}
            hiddenScenery={shown.hiddenScenery}
            geometry={geometry}
            camera={camera}
            selected={shown.selected}
            carried={shown.carried}
            dimTrack={shown.dimTrack}
            overlay={shown.overlay}
          />
        )}
      </div>
      <EditorBars
        tab={tab}
        notice={notice?.tab === tab ? notice.text : null}
        tools={shown.tools}
        covered={shown.covered}
        undo={shown.undo}
        onTab={onTab}
        onBack={onClose}
      />
      {shown.sheet}
    </div>
  )
}
