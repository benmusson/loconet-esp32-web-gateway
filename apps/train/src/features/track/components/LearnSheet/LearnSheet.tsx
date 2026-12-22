/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import { Button, List, StatusRow } from '@loconet-web-gateway/ui'

import StopButton from '../../../../components/StopButton'
import MapSheet from '../../../village/components/MapSheet'
import type { Learn } from '../../hooks/useLearn'
import type { LearnedLoop } from '../../utils/learnedLoop'
import learnProblemText, {
  learnFailureText,
} from '../../utils/learnProblemText'
import './learnSheet.css'

/** Where the user has got to in confirming a learned lap. */
export type LearnStep = 'run' | 'pick' | 'confirm' | 'saved'

export interface LearnSheetProps {
  learning: Learn
  loop: LearnedLoop | null
  step: LearnStep
  detents: number[]
  detent: number
  container: HTMLElement | null
  onDetentChange: (detent: number) => void
  onOtherWay: () => void
  onSave: () => void
  onDone: () => void
}

const LAPS = { warming: 'First lap', measuring: 'Second lap' }

function Actions({ children }: { children: React.ReactNode }) {
  return <div className="learn-sheet-actions">{children}</div>
}

function Run({ learning }: { learning: Learn }) {
  const { learn, busy } = learning
  if (learn?.state === 'warming' || learn?.state === 'measuring') {
    return (
      <>
        <List footer="The train stops by itself after the second lap.">
          <StatusRow
            label={LAPS[learn.state]}
            value={`${learn.seen} ${learn.seen === 1 ? 'section' : 'sections'}`}
          />
        </List>
        <Actions>
          <StopButton disabled={busy} onStop={learning.stop} />
        </Actions>
      </>
    )
  }
  const failed = learn?.state === 'failed'
  return (
    <>
      <p className="map-sheet-text">
        {failed
          ? learnFailureText(learn.problem)
          : 'Put the train anywhere on the track. It goes round twice on its own while the gateway notes every section.'}
      </p>
      <Actions>
        <Button
          variant="primary"
          size="lg"
          icon="play"
          disabled={busy}
          onClick={learning.start}
        >
          {failed ? 'Try again' : 'Start'}
        </Button>
      </Actions>
    </>
  )
}

function Problems({ loop, learning }: { loop: LearnedLoop; learning: Learn }) {
  return (
    <>
      <List
        header="Something looks wrong"
        footer="Check the detectors and that the train ran smoothly, then try again."
      >
        {loop.problems.map((problem) => (
          <StatusRow
            key={`${problem.kind}-${problem.address}`}
            label={learnProblemText(problem)}
          />
        ))}
      </List>
      <Actions>
        <Button
          variant="primary"
          size="lg"
          icon="play"
          disabled={learning.busy}
          onClick={learning.start}
        >
          Try again
        </Button>
      </Actions>
    </>
  )
}

function stepText(step: LearnStep, loop: LearnedLoop): string {
  const count = `${loop.zones.length} sections`
  if (step === 'pick')
    return `Found ${count}. Tap the track where the train started.`
  if (step === 'confirm') return 'Does the arrow point the way the train went?'
  return loop.zones.some((zone) => zone.station)
    ? `Saved ${count} as places.`
    : `Saved ${count} as places. Pick the stations in Places.`
}

/**
 * Learning the track in the sheet below the map: what to do first and Start, the lap under way with Stop, then
 * anything that looks wrong with Try again, or the sections found, where the train started and which way it went,
 * and Save.
 */
export default function LearnSheet({
  learning,
  loop,
  step,
  detents,
  detent,
  container,
  onDetentChange,
  onOtherWay,
  onSave,
  onDone,
}: LearnSheetProps) {
  const found = loop && loop.problems.length === 0 ? loop : null
  return (
    <MapSheet
      title="Learn the track"
      detents={detents}
      detent={detent}
      container={container}
      onDetentChange={onDetentChange}
      onDone={onDone}
    >
      {!loop && <Run learning={learning} />}
      {loop && !found && <Problems loop={loop} learning={learning} />}
      {found && <p className="map-sheet-text">{stepText(step, found)}</p>}
      {found && step === 'confirm' && (
        <Actions>
          <Button
            variant="secondary"
            size="lg"
            icon="rotateCcw"
            onClick={onOtherWay}
          >
            Other way
          </Button>
          <Button variant="primary" size="lg" icon="check" onClick={onSave}>
            Save
          </Button>
        </Actions>
      )}
      <ErrorText error={learning.error} />
    </MapSheet>
  )
}
