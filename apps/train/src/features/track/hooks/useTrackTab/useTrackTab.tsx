/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'
import { useMemo, useState } from 'react'

import type {
  EditorTab,
  EditorTabInput,
} from '../../../village/utils/editorTab'
import trackPoint from '../../../village/utils/trackPoint'
import type { MapPoint } from '../../../village/utils/villagePlan'
import BuildPalette from '../../components/BuildPalette'
import JointSheet from '../../components/JointSheet'
import LearnSheet, { type LearnStep } from '../../components/LearnSheet'
import PieceSheet from '../../components/PieceSheet'
import TrackLayer from '../../components/TrackLayer'
import TrackTools from '../../components/TrackTools'
import type { PieceChange } from '../../utils/editPiece'
import fitPieces from '../../utils/fitPieces'
import isPieceLoop from '../../utils/isPieceLoop'
import learnedLoop from '../../utils/learnedLoop'
import learnedPreview, { type LearnedStart } from '../../utils/learnedPreview'
import loopArea from '../../utils/loopArea'
import nearestFraction from '../../utils/nearestFraction'
import pieceAt from '../../utils/pieceAt'
import piecePoints from '../../utils/piecePoints'
import removeJoint, { FEWEST_JOINTS } from '../../utils/removeJoint'
import splitSpan from '../../utils/splitSpan'
import straightenSpan from '../../utils/straightenSpan'
import trackHit, { type TrackHit } from '../../utils/trackHit'
import useLearn from '../useLearn'
import useTrackBuild from '../useTrackBuild'
import useTrackEditor from '../useTrackEditor'
import useTrackGestures from '../useTrackGestures'

/** The track tab: the editor's own input, the zones and how to change them. */
export interface TrackTabInput extends EditorTabInput {
  zones: readonly TrainZone[]
  onZones: (zones: TrainZone[]) => void
  onHold: (discard: (() => void) | null) => void
}

type Mode = 'edit' | 'draw' | 'learn'

const SMALL = 0
const PICK_REACH = 30
const PALETTE_HEIGHT = 200
const REACH_PX = 22

/**
 * The layout editor's track tab. Draw builds a loop of straight and curved pieces from one drawn with a finger, and
 * Build lays a new one piece by piece from a palette until it closes; a tap picks a piece, whose sheet makes it
 * longer, shorter, wider, tighter, turn more or less, adds a piece after it, or removes it, the loop closing again
 * each time or the piece shaking when it can't. The default loop of flex track is edited by its joints
 * instead: a tap picks one, which drags to move and whose handles change the bend, and whose sheet adds, straightens
 * or removes. Where zones were learned, their starts drag along the loop. Learn runs the train round twice, then the user taps where it
 * started, checks the way it went and saves the sections as places along the loop. Every change saves as it is made.
 * @param input The editor's map, camera and village, the zones and how to change them.
 */
export default function useTrackTab({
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
  zones,
  onZones,
  onHold,
}: TrackTabInput): EditorTab {
  const editor = useTrackEditor(draft)
  const learning = useLearn()
  const [mode, setMode] = useState<Mode>('edit')
  const [selected, setSelected] = useState<number | null>(null)
  const [stroke, setStroke] = useState<MapPoint[] | null>(null)
  const [detent, setDetent] = useState(SMALL)
  const [start, setStart] = useState<LearnedStart | null>(null)
  const [saved, setSaved] = useState(false)
  const [piece, setPiece] = useState<number | null>(null)
  const [refused, setRefused] = useState(0)
  const pieces = editor.track !== null && isPieceLoop(editor.track)
  const build = useTrackBuild(say, onHold, (closed) => {
    editor.replace(closed)
    setMode('edit')
    say('Loop closed. Tap a piece to change it.')
  })
  const building = active && build.building !== null
  const learn = learning.learn
  const loop = useMemo(
    () => (learn?.state === 'done' ? learnedLoop(learn, zones) : null),
    [learn, zones]
  )
  const found = loop !== null && loop.problems.length === 0
  const step: LearnStep = saved
    ? 'saved'
    : start
      ? 'confirm'
      : found
        ? 'pick'
        : 'run'
  const picking = mode === 'learn' && (step === 'pick' || step === 'confirm')
  const preview =
    loop && start ? learnedPreview(loop, editor.joints, start) : null
  const joint =
    active && mode === 'edit' && !building && !pieces ? selected : null
  const picked =
    active && mode === 'edit' && !building && pieces && editor.track
      ? piece
      : null
  const pickedSegment =
    picked === null ? null : (editor.track?.segments[picked] ?? null)
  const sheetOpen =
    active && (mode === 'learn' || joint !== null || pickedSegment !== null)
  const covered = sheetOpen
    ? bars.sheet[detent]
    : bars.bottom + (building ? PALETTE_HEIGHT : 0)

  const endLearning = () => {
    if (learn?.state === 'warming' || learn?.state === 'measuring') {
      learning.stop()
    }
    setMode('edit')
    setStart(null)
    setSaved(false)
  }
  const startLearning = () => {
    setStart(null)
    setSaved(false)
    learning.start()
  }
  const finishStroke = (points: MapPoint[]) => {
    setStroke(null)
    const sameWay =
      Math.sign(loopArea(points)) === Math.sign(loopArea(geometry.points))
    const fitted = fitPieces(sameWay ? points : [...points].reverse())
    if (!fitted) {
      say('Draw a bigger loop, all the way round.')
      return
    }
    editor.replace(fitted)
    setPiece(null)
    setMode('edit')
    say('Tap a piece to change it.')
  }
  const changePiece = (change: PieceChange) => {
    if (picked === null) return
    if (!editor.changePiece(picked, change)) {
      setRefused((count) => count + 1)
      say('That change won’t close the loop.')
    } else if (change === 'remove') {
      setPiece(null)
    } else if (change.startsWith('add')) {
      setPiece(picked + 1)
    }
  }

  useTrackGestures<TrackHit>({
    target,
    enabled: active,
    mode: mode === 'draw' ? 'draw' : picking ? 'pick' : 'edit',
    area: { ...size, top: bars.top, bottom: covered },
    camera,
    hitAt: (point, reach) =>
      mode === 'edit' && !building
        ? trackHit(
            {
              joints: editor.joints,
              selected: pieces ? null : selected,
              zones: editor.track?.zones ?? [],
              geometry,
            },
            point,
            reach
          )
        : null,
    onCamera,
    onTap: (point, hit) => {
      if (picking) {
        const near = nearestFraction(geometry, point)
        if (near.distance <= PICK_REACH) {
          setStart({ fraction: near.fraction, reverse: false })
        }
        return
      }
      if (mode !== 'edit' || building) return
      if (pieces) {
        setRefused(0)
        setPiece(pieceAt(geometry, point, REACH_PX / camera.scale))
        if (piece === null) setDetent(SMALL)
        return
      }
      setSelected(hit?.kind === 'joint' ? hit.index : null)
      if (hit?.kind === 'joint' && selected === null) setDetent(SMALL)
    },
    onMove: (hit, point, last) => {
      if (hit.kind === 'joint') setSelected(hit.index)
      editor.move(hit, point, last, geometry)
    },
    onStroke: (points, last) => {
      if (last) finishStroke(points)
      else setStroke([...points])
    },
  })

  const change = (next: typeof editor.joints) => editor.change(next)
  const pieceEnds = geometry.marks.map((mark) => ({
    ...trackPoint(mark, geometry),
    heading: 0,
    before: 0,
    after: 0,
  }))
  const overlay = active && (
    <TrackLayer
      geometry={geometry}
      build={
        building
          ? { laid: build.laid, ghosts: build.ghosts, refused: build.refused }
          : null
      }
      joints={building ? [] : pieces ? pieceEnds : editor.joints}
      piece={
        picked === null
          ? null
          : { points: piecePoints(geometry, picked), refused }
      }
      selected={joint}
      zones={preview?.shown ?? editor.track?.zones ?? []}
      stroke={stroke}
      picking={picking}
      start={start}
      scale={camera.scale}
    />
  )
  const tools = building ? (
    <BuildPalette
      sizes={build.sizes}
      closing={build.closing}
      onSizes={build.setSizes}
      onAdd={build.add}
      onRemoveLast={build.removeLast}
      onClose={build.close}
      onCancel={build.cancel}
    />
  ) : (
    <TrackTools
      drawing={mode === 'draw'}
      onCancel={() => {
        setStroke(null)
        setMode('edit')
      }}
      onDraw={() => {
        setSelected(null)
        setPiece(null)
        setMode('draw')
        say('Draw the loop with one finger.')
      }}
      onBuild={() => {
        setSelected(null)
        setPiece(null)
        build.begin()
        say('Add pieces from the open end.')
      }}
      onLearn={() => {
        setSelected(null)
        setPiece(null)
        setDetent(SMALL)
        setMode('learn')
      }}
    />
  )
  const learnSheet = (
    <LearnSheet
      learning={{ ...learning, start: startLearning }}
      loop={loop}
      step={step}
      detents={bars.sheet}
      detent={detent}
      container={container}
      onDetentChange={setDetent}
      onOtherWay={() =>
        start && setStart({ ...start, reverse: !start.reverse })
      }
      onSave={() => {
        if (!loop || !preview) return
        editor.learn(preview.joints, preview.zones, start?.reverse ?? false)
        onZones(loop.zones)
        setSaved(true)
      }}
      onDone={endLearning}
    />
  )
  const pieceSheet = picked !== null && pickedSegment && (
    <PieceSheet
      segment={pickedSegment}
      detents={bars.sheet}
      detent={detent}
      container={container}
      onDetentChange={setDetent}
      onChange={changePiece}
      onDone={() => setPiece(null)}
    />
  )
  const jointSheet = joint !== null && (
    <JointSheet
      number={joint + 1}
      removable={editor.joints.length > FEWEST_JOINTS}
      detents={bars.sheet}
      detent={detent}
      container={container}
      onDetentChange={setDetent}
      onAddAfter={() => {
        change(splitSpan(editor.joints, joint))
        setSelected(joint + 1)
      }}
      onStraighten={() => change(straightenSpan(editor.joints, joint))}
      onRemove={() => {
        change(removeJoint(editor.joints, joint))
        setSelected(null)
      }}
      onDone={() => setSelected(null)}
    />
  )
  return {
    selected: null,
    carried: null,
    covered,
    overlay,
    tools: sheetOpen ? null : tools,
    sheet: active && (mode === 'learn' ? learnSheet : pieceSheet || jointSheet),
  }
}
