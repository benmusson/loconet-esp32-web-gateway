/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'
import { Button } from '@loconet-web-gateway/ui'
import { useMemo, useState } from 'react'

import type {
  EditorTab,
  EditorTabInput,
} from '../../../village/utils/editorTab'
import type { MapPoint } from '../../../village/utils/villagePlan'
import JointSheet from '../../components/JointSheet'
import LearnSheet, { type LearnStep } from '../../components/LearnSheet'
import TrackLayer from '../../components/TrackLayer'
import alignLoop from '../../utils/alignLoop'
import fitStroke from '../../utils/fitStroke'
import learnedLoop from '../../utils/learnedLoop'
import learnedPreview, { type LearnedStart } from '../../utils/learnedPreview'
import nearestFraction from '../../utils/nearestFraction'
import removeJoint, { FEWEST_JOINTS } from '../../utils/removeJoint'
import splitSpan from '../../utils/splitSpan'
import straightenSpan from '../../utils/straightenSpan'
import trackHit, { type TrackHit } from '../../utils/trackHit'
import useLearn from '../useLearn'
import useTrackEditor from '../useTrackEditor'
import useTrackGestures from '../useTrackGestures'

/** The track tab: the editor's own input, the zones and how to change them. */
export interface TrackTabInput extends EditorTabInput {
  zones: readonly TrainZone[]
  onZones: (zones: TrainZone[]) => void
}

type Mode = 'edit' | 'draw' | 'learn'

const SMALL = 0
const PICK_REACH = 30

/**
 * The layout editor's track tab. Draw takes a loop drawn with one finger and fits a smooth one to it; a tap picks a
 * joint, which drags to move and whose handles change the bend, and whose sheet adds, straightens or removes; where
 * zones were learned, their starts drag along the loop. Learn runs the train round twice, then the user taps where it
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
}: TrackTabInput): EditorTab {
  const editor = useTrackEditor(draft)
  const learning = useLearn()
  const [mode, setMode] = useState<Mode>('edit')
  const [selected, setSelected] = useState<number | null>(null)
  const [stroke, setStroke] = useState<MapPoint[] | null>(null)
  const [detent, setDetent] = useState(SMALL)
  const [start, setStart] = useState<LearnedStart | null>(null)
  const [saved, setSaved] = useState(false)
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
  const joint = active && mode === 'edit' ? selected : null
  const sheetOpen = active && (mode === 'learn' || joint !== null)
  const covered = sheetOpen ? bars.sheet[detent] : bars.bottom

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
    const fitted = fitStroke(points)
    if (!fitted) {
      say('Draw a bigger loop, all the way round.')
      return
    }
    editor.change(alignLoop(fitted, geometry))
    setMode('edit')
    say('Drag a joint to fine-tune the loop.')
  }

  useTrackGestures<TrackHit>({
    target,
    enabled: active,
    mode: mode === 'draw' ? 'draw' : picking ? 'pick' : 'edit',
    area: { ...size, top: bars.top, bottom: covered },
    camera,
    hitAt: (point, reach) =>
      mode === 'edit'
        ? trackHit(
            {
              joints: editor.joints,
              selected,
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
      if (mode !== 'edit') return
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
  const overlay = active && (
    <TrackLayer
      geometry={geometry}
      joints={editor.joints}
      selected={joint}
      zones={preview?.shown ?? editor.track?.zones ?? []}
      stroke={stroke}
      picking={picking}
      start={start}
      scale={camera.scale}
    />
  )
  const tools =
    mode === 'draw' ? (
      <Button
        variant="secondary"
        size="lg"
        icon="x"
        onClick={() => {
          setStroke(null)
          setMode('edit')
        }}
      >
        Cancel
      </Button>
    ) : (
      <>
        <Button
          variant="secondary"
          size="lg"
          icon="pencil"
          onClick={() => {
            setSelected(null)
            setMode('draw')
            say('Draw the loop with one finger.')
          }}
        >
          Draw
        </Button>
        <Button
          variant="primary"
          size="lg"
          icon="route"
          onClick={() => {
            setSelected(null)
            setDetent(SMALL)
            setMode('learn')
          }}
        >
          Learn
        </Button>
      </>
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
        editor.learn(preview.joints, preview.zones)
        onZones(loop.zones)
        setSaved(true)
      }}
      onDone={endLearning}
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
    sheet: active && (mode === 'learn' ? learnSheet : jointSheet),
  }
}
