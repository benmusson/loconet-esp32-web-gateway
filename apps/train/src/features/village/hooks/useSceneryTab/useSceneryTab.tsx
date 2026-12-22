/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  VillageScenery,
  VillageSceneryKind,
} from '@loconet-web-gateway/api'
import { useState } from 'react'

import MapSprite from '../../components/MapSprite'
import ScenerySheet, { type SceneryChange } from '../../components/ScenerySheet'
import SceneryTray from '../../components/SceneryTray'
import type { EditorTab, EditorTabInput } from '../../utils/editorTab'
import sceneryBox, { sceneryScale } from '../../utils/sceneryBox'
import sceneryOnTrack, { sceneryPlaceable } from '../../utils/sceneryOnTrack'
import useEditorGestures from '../useEditorGestures'
import useSceneryEditor from '../useSceneryEditor'

const SMALL = 0
const SIZE_STEP = 10
const SMALLEST = 50
const LARGEST = 150

const resized = (piece: VillageScenery, step: number): VillageScenery => ({
  ...piece,
  size: Math.min(LARGEST, Math.max(SMALLEST, piece.size + step)),
})

const RIM = 2

function outline(piece: VillageScenery, kind: string, key: string) {
  const box = sceneryBox(piece)
  return (
    <rect
      key={key}
      className="editor-outline"
      data-kind={kind}
      x={box.x - box.halfWidth - RIM}
      y={box.y - box.halfHeight - RIM}
      width={box.halfWidth * 2 + RIM * 2}
      height={box.halfHeight * 2 + RIM * 2}
      rx="2"
    />
  )
}

/**
 * The layout editor's scenery tab. A tray along the bottom picks a kind of scenery, and a tap on open snow places one
 * there; one finger carries a piece or pans, two fingers zoom, and a tap opens a piece's sheet to make it bigger or
 * smaller, mirror it, copy it beside itself or take it away. Undo takes back the last changes, one at a time. A piece let go on the track goes back where it was, and
 * pieces a new track has left on the rails are outlined in red.
 * @param input The editor's map, camera and village.
 */
export default function useSceneryTab({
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
}: EditorTabInput): EditorTab {
  const editor = useSceneryEditor(draft)
  const [kind, setKind] = useState<VillageSceneryKind>('tree')
  const [selected, setSelected] = useState<number | null>(null)
  const [detent, setDetent] = useState(SMALL)
  const current = active && selected !== null ? editor.scenery[selected] : null
  const covered = current ? bars.sheet[detent] : bars.bottom

  const place = (spot: { x: number; y: number }) => {
    const piece = { kind, ...spot, size: 100, tint: 0, mirror: false }
    if (!sceneryPlaceable(piece, geometry)) {
      say('Scenery can’t stand on the track.')
      return
    }
    if (editor.full) {
      say('The village has all the scenery it can hold.')
      return
    }
    setSelected(editor.add(kind, spot))
    setDetent(SMALL)
  }

  const carried = useEditorGestures({
    target,
    enabled: active,
    area: { ...size, top: bars.top, bottom: covered },
    camera,
    items: editor.scenery.map((piece, index) => ({
      id: index + 1,
      x: piece.x,
      y: piece.y,
      box: sceneryBox(piece),
    })),
    onCamera,
    onTap: (id, spot) => {
      if (id !== null) {
        setSelected(id - 1)
        setDetent(SMALL)
      } else if (selected !== null) {
        setSelected(null)
      } else {
        place({ x: Math.round(spot.x), y: Math.round(spot.y) })
      }
    },
    onCarry: (id) => {
      if (id - 1 === selected) setDetent(SMALL)
    },
    onDrop: (spot) => {
      const index = spot.id - 1
      const piece = editor.scenery[index]
      if (!piece) return
      setSelected(index)
      if (sceneryPlaceable({ ...piece, ...spot }, geometry)) {
        editor.move(index, spot)
      } else {
        say('Scenery can’t stand on the track.')
      }
    },
  })

  const change = (what: SceneryChange) => {
    if (selected === null || !current) return
    if (what === 'remove') {
      editor.remove(selected)
      setSelected(null)
    } else if (what === 'copy') {
      const copied = editor.copy(selected)
      if (copied < 0) say('The village has all the scenery it can hold.')
      else setSelected(copied)
    } else if (what === 'mirror') {
      editor.update(selected, { ...current, mirror: !current.mirror })
    } else {
      editor.update(
        selected,
        resized(current, what === 'bigger' ? SIZE_STEP : -SIZE_STEP)
      )
    }
  }

  const lifted = carried ? carried.id - 1 : null
  const liftedPiece = lifted === null ? null : editor.scenery[lifted]
  const stranded = active ? sceneryOnTrack(editor.scenery, geometry) : []
  const overlay = active && (
    <g>
      {stranded.map((index) =>
        outline(editor.scenery[index], 'stranded', `stranded-${index}`)
      )}
      {current && !liftedPiece && outline(current, 'selected', 'selected')}
      {liftedPiece && carried && (
        <>
          <g className="editor-ghost">
            <MapSprite
              kind={liftedPiece.kind}
              x={liftedPiece.x}
              y={liftedPiece.y}
              scale={sceneryScale(liftedPiece.size)}
              tint={liftedPiece.tint}
              mirror={liftedPiece.mirror}
            />
          </g>
          <MapSprite
            kind={liftedPiece.kind}
            x={carried.x}
            y={carried.y}
            scale={sceneryScale(liftedPiece.size)}
            tint={liftedPiece.tint}
            mirror={liftedPiece.mirror}
          />
          {outline({ ...liftedPiece, ...carried }, 'carried', 'carried')}
        </>
      )}
    </g>
  )
  return {
    selected: null,
    carried: null,
    hiddenScenery: active ? lifted : null,
    dimTrack: false,
    undo: current ? null : { canUndo: editor.canUndo, onUndo: editor.undo },
    covered,
    overlay,
    tools: current ? null : <SceneryTray kind={kind} onKind={setKind} />,
    sheet: current && selected !== null && (
      <ScenerySheet
        piece={current}
        detents={bars.sheet}
        detent={detent}
        container={container}
        onDetentChange={setDetent}
        onChange={change}
        onDone={() => setSelected(null)}
      />
    ),
  }
}
