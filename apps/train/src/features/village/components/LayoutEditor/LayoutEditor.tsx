/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'
import {
  useElementSize,
  useMediaQuery,
  useSafeArea,
} from '@loconet-web-gateway/ui'
import { useCallback, useEffect, useRef, useState } from 'react'

import type { MapPoint } from '../../../../utils/geometry'
import TrackLayer from '../../../track/components/TrackLayer'
import useLearnTool from '../../../track/hooks/useLearnTool'
import useTrackGeometry from '../../../track/hooks/useTrackGeometry'
import useTrackPieces from '../../../track/hooks/useTrackPieces'
import useAddItem from '../../hooks/useAddItem'
import useEditorCamera from '../../hooks/useEditorCamera'
import useEditorNotice from '../../hooks/useEditorNotice'
import useLayoutDrag from '../../hooks/useLayoutDrag'
import useLayoutHistory from '../../hooks/useLayoutHistory'
import useMapGestures from '../../hooks/useMapGestures'
import usePickedSheet from '../../hooks/usePickedSheet'
import useSceneryEditor from '../../hooks/useSceneryEditor'
import useVillageDraft from '../../hooks/useVillageDraft'
import useVillageEditor from '../../hooks/useVillageEditor'
import type { AddSection } from '../../utils/addChoices'
import { toWorld } from '../../utils/editorCamera'
import layoutHit, { type LayoutPick, samePick } from '../../utils/layoutHit'
import trackOverlay from '../../utils/trackOverlay'
import villageEditorBars from '../../utils/villageEditorBars'
import EditorMap from '../EditorMap'
import EditorNotice from '../EditorNotice'
import EditorToolbar, { type EditorTool } from '../EditorToolbar'
import { MapPanel } from '../MapSheet'
import ToolSheet from '../ToolSheet'
import ZoomButtons from '../ZoomButtons'
import './layoutEditor.css'

export interface LayoutEditorProps {
  zones: readonly TrainZone[]
  open: number | 'new' | null
  onClose: () => void
  onAdded: (id: number) => void
  onZones: (zones: TrainZone[]) => void
}

const SMALL = 0
const MIDDLE = 1
const SNAP_PX = 24
const WIDE = '(min-width: 900px)'

/**
 * The village's one map editor: track, buildings and scenery on one map, any of them picked with a tap and moved by
 * dragging, with Add, Draw, Learn, JSON, Undo and Redo along the top. On a phone what is picked and the open tool show
 * in a sheet below the map; on a wide screen in a panel beside it, which offers things to add while nothing else is
 * open. Every change saves as it is made.
 */
export default function LayoutEditor({
  zones,
  open,
  onClose,
  onAdded,
  onZones,
}: LayoutEditorProps) {
  const history = useLayoutHistory(useVillageDraft())
  const wide = useMediaQuery(WIDE)
  const safe = useSafeArea()
  const [root, setRoot] = useState<HTMLDivElement | null>(null)
  const [panel, setPanel] = useState<HTMLElement | null>(null)
  const target = useRef<HTMLDivElement | null>(null)
  const [measure, size] = useElementSize<HTMLDivElement>()
  const frame = useCallback(
    (element: HTMLDivElement | null) => {
      target.current = element
      measure(element)
    },
    [measure]
  )
  const opened = typeof open === 'number' ? open : null
  const [picked, setPicked] = useState<LayoutPick | null>(
    opened === null ? null : { kind: 'building', id: opened }
  )
  const [named, setNamed] = useState<number | null>(null)
  const [tool, setTool] = useState<EditorTool | null>(null)
  const [section, setSection] = useState<AddSection>('piece')
  const [wholeTrack, setWholeTrack] = useState(false)
  const [detent, setDetent] = useState(opened === null ? SMALL : MIDDLE)
  const [stroke, setStroke] = useState<MapPoint[] | null>(null)
  const { notice, say } = useEditorNotice()
  const bars = villageEditorBars(safe, size.height)
  const focus = history.value?.buildings.find(({ id }) => id === opened)
  const { camera, view, setCamera, fit, zoom } = useEditorCamera(
    size,
    bars,
    wide,
    focus ?? null
  )
  const reach = SNAP_PX / view.scale
  const drag = useLayoutDrag({ history, picked, wholeTrack, reach, say })
  const shown = drag.preview ?? history.value
  const geometry = useTrackGeometry(shown?.track)
  const buildings = useVillageEditor(history, geometry)
  const scenery = useSceneryEditor(history)
  const track = useTrackPieces(history)
  const sheet = {
    detents: bars.sheet,
    detent,
    container: root,
    onDetentChange: setDetent,
  }
  const pick = (next: LayoutPick | null) => {
    if (next && !picked) setDetent(SMALL)
    setPicked(next)
    setNamed(null)
    setWholeTrack(false)
    if (next) setTool(null)
  }
  const add = useAddItem({
    track,
    buildings,
    scenery,
    reach,
    onPick: pick,
    onBuilding: (id) => {
      setNamed(id)
      onAdded(id)
    },
    say,
  })
  const middle = () =>
    toWorld(view, {
      x: size.width / 2,
      y: (size.height - (wide ? 0 : bars.sheet[SMALL])) / 2,
    })
  const learn = useLearnTool({
    geometry,
    zones,
    sheet: { detents: bars.sheet, container: root },
    onSave: track.learn,
    onZones,
    onDone: () => setTool(null),
  })
  const picking = tool === 'learn' && learn.picking

  const addNew = useRef(open === 'new')
  useEffect(() => {
    if (!camera || !addNew.current) return
    addNew.current = false
    add({ kind: 'building', style: 'cottage' }, middle())
  })

  useMapGestures({
    target,
    enabled: camera !== null && history.value !== null,
    mode: tool === 'draw' ? 'draw' : picking ? 'pick' : 'edit',
    size,
    camera: view,
    hitAt: (point, within) =>
      history.value ? layoutHit(history.value, picked, point, within) : null,
    onCamera: setCamera,
    onTap: (point, hit) => {
      if (picking) learn.pick(point)
      else pick(hit ? drag.pickOf(hit) : null)
    },
    onMove: (hit, from, to, last) => {
      const now = drag.pickOf(hit)
      if (!samePick(now, picked)) pick(now)
      drag.move(hit, from, to, last, geometry)
    },
    onStroke: (points, last) => {
      if (!last) return setStroke([...points])
      setStroke(null)
      setTool(null)
      say(
        drag.drawn(points, geometry)
          ? 'Tap a piece to change it.'
          : 'Draw a bigger loop, all the way round.'
      )
    },
  })

  const pickedSheet = usePickedSheet({
    picked,
    shown,
    named,
    buildings,
    scenery,
    track,
    wholeTrack,
    sheet,
    onPick: pick,
    onWholeTrack: setWholeTrack,
    say,
  })
  const toolSheet = history.value && (
    <ToolSheet
      tool={tool}
      wide={wide}
      layout={history.value}
      learn={learn.sheet}
      section={section}
      sheet={sheet}
      onSection={setSection}
      onAdd={(item) => add(item, middle())}
      onCarry={(item, point, last) =>
        drag.carry(item, point, last, target.current, view, add)
      }
      onApply={(layout) => {
        history.change(layout)
        pick(null)
        say('Layout applied.')
      }}
      onJson={() => setTool('json')}
      onClose={() => setTool(null)}
    />
  )
  const shownSheet = pickedSheet ?? toolSheet
  const covered = wide ? 0 : shownSheet ? bars.sheet[detent] : safe.bottom

  return (
    <div ref={setRoot} className="layout-editor" data-wide={wide || undefined}>
      <EditorToolbar
        tool={tool}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        showFit={!wide}
        onTool={(next) => {
          setTool(next)
          setPicked(null)
          if (next === 'draw') say('Draw the loop all the way round.')
        }}
        onUndo={history.undo}
        onRedo={history.redo}
        onFit={fit}
        onBack={onClose}
      />
      <div ref={frame} className="layout-editor-canvas">
        {camera && shown && (
          <EditorMap
            zones={zones}
            layout={shown}
            geometry={geometry}
            camera={camera}
            picked={picked}
            overlay={
              <TrackLayer
                {...trackOverlay(shown.track, picked)}
                geometry={geometry}
                zones={learn.shown ?? geometry.zones}
                stroke={stroke}
                picking={picking}
                start={learn.start}
                scale={view.scale}
              />
            }
          />
        )}
        {wide && <ZoomButtons onZoom={zoom} onFit={fit} />}
        <EditorNotice notice={notice} bottom={covered} />
      </div>
      {wide && (
        <aside
          ref={setPanel}
          className="layout-panel"
          aria-label="Layout panel"
        />
      )}
      <MapPanel value={wide ? panel : null}>{shownSheet}</MapPanel>
    </div>
  )
}
