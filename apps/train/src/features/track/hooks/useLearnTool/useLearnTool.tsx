/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackZone, TrainZone } from '@loconet-web-gateway/api'
import { type ReactNode, useMemo, useState } from 'react'

import type { TrackGeometry } from '../../../village/utils/trackPoint'
import type { MapPoint } from '../../../village/utils/villagePlan'
import LearnSheet, { type LearnStep } from '../../components/LearnSheet'
import type { TrackStartMark } from '../../components/TrackLayer'
import learnedLoop from '../../utils/learnedLoop'
import learnedPreview, { type LearnedStart } from '../../utils/learnedPreview'
import nearestFraction from '../../utils/nearestFraction'
import useLearn from '../useLearn'

/** What learning the sections needs from the editor: the loop, the zones, and what to call. */
export interface LearnToolInput {
  geometry: TrackGeometry
  zones: readonly TrainZone[]
  sheet: { detents: number[]; container: HTMLElement | null }
  onSave: (zones: TrackZone[], reverse: boolean) => void
  onZones: (zones: TrainZone[]) => void
  onDone: () => void
}

/** Learning the sections as the editor shows it: whether a tap picks a spot, what to draw, and the sheet. */
export interface LearnTool {
  picking: boolean
  start: TrackStartMark | null
  shown: TrackZone[] | null
  pick: (point: MapPoint) => void
  sheet: ReactNode
}

const PICK_REACH = 30
const SMALL = 0

/**
 * Learning the sections: the train runs round twice, then the user taps where it started on the loop, checks the way
 * it went and saves the sections as places along the loop, turned round when it went the other way.
 * @param input The loop, the zones, the sheet's heights and where it goes, and what to call.
 */
export default function useLearnTool({
  geometry,
  zones,
  sheet,
  onSave,
  onZones,
  onDone,
}: LearnToolInput): LearnTool {
  const learning = useLearn()
  const [start, setStart] = useState<LearnedStart | null>(null)
  const [saved, setSaved] = useState(false)
  const [detent, setDetent] = useState(SMALL)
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
  const preview = loop && start ? learnedPreview(loop, start) : null
  const finish = () => {
    if (learn?.state === 'warming' || learn?.state === 'measuring') {
      learning.stop()
    }
    setStart(null)
    setSaved(false)
    onDone()
  }
  return {
    picking: step === 'pick' || step === 'confirm',
    start,
    shown: preview?.shown ?? null,
    pick: (point) => {
      const near = nearestFraction(geometry, point)
      if (near.distance <= PICK_REACH) {
        setStart({ fraction: near.fraction, reverse: false })
      }
    },
    sheet: (
      <LearnSheet
        learning={{
          ...learning,
          start: () => {
            setStart(null)
            setSaved(false)
            learning.start()
          },
        }}
        loop={loop}
        step={step}
        detents={sheet.detents}
        detent={detent}
        container={sheet.container}
        onDetentChange={setDetent}
        onOtherWay={() =>
          start && setStart({ ...start, reverse: !start.reverse })
        }
        onSave={() => {
          if (!loop || !preview) return
          onSave(preview.zones, start?.reverse ?? false)
          onZones(loop.zones)
          setSaved(true)
        }}
        onDone={finish}
      />
    ),
  }
}
