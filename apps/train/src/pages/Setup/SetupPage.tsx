/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import {
  useAsyncAction,
  useElementSize,
  useEntrance,
  type ViewMotion,
} from '@loconet-web-gateway/ui'
import { type ComponentType, useState } from 'react'

import learnedLapComplete from '../../features/setup/utils/learnedLapComplete'
import type { LearnedSpot } from '../../features/setup/utils/learnSpots'
import nextStep, {
  WIZARD_STEPS,
  type WizardStep,
} from '../../features/setup/utils/nextStep'
import previousStep from '../../features/setup/utils/previousStep'
import startAtLowest from '../../features/setup/utils/startAtLowest'
import stepErrors from '../../features/setup/utils/stepErrors'
import suggestStations from '../../features/setup/utils/suggestStations'
import zonesFromSpots from '../../features/setup/utils/zonesFromSpots'
import useConfigDraft from '../../hooks/useConfigDraft'
import useSettings from '../../hooks/useSettings'
import useTrain from '../../hooks/useTrain'
import { saveSettings, startTimetable } from '../../store'
import timeZoneForIana from '../../utils/timeZoneForIana'
import SetupBar from './SetupBar'
import SetupDone from './SetupDone'
import SetupLap from './SetupLap'
import SetupProgress from './SetupProgress'
import SetupSchedule from './SetupSchedule'
import SetupStops from './SetupStops'
import SetupTrack from './SetupTrack'
import SetupWelcome from './SetupWelcome'
import type { SetupStepProps } from './setupStep'
import './setup.css'

const steps: Record<
  WizardStep,
  { title: string; View: ComponentType<SetupStepProps> }
> = {
  welcome: { title: 'Welcome', View: SetupWelcome },
  track: { title: 'Put the train on the track', View: SetupTrack },
  lap: { title: 'Learn the way round', View: SetupLap },
  stops: { title: 'Name the places', View: SetupStops },
  schedule: { title: 'Schedule', View: SetupSchedule },
  done: { title: 'All set', View: SetupDone },
}

export interface SetupPageProps {
  onSkip: () => void
  onDone: () => void
}

/**
 * The first-time setup, full screen and one friendly step at a time: welcome, put the train on
 * the track, learn the way round on one lap, name the places and pick the stations, set the
 * schedule, and start the train. Back and Continue stay at the bottom, in reach of a thumb.
 */
export default function SetupPage({ onSkip, onDone }: SetupPageProps) {
  const settings = useSettings()
  const [draft, setDraft] = useConfigDraft()
  const [{ step, motion }, setPlace] = useState<{
    step: WizardStep
    motion: ViewMotion | null
  }>({ step: 'welcome', motion: null })
  const [learned, setLearned] = useState<LearnedSpot[]>([])
  const [checked, setChecked] = useState(false)
  const [barRef, bar] = useElementSize<HTMLDivElement>()
  const finish = useAsyncAction()
  const seen = useTrain((state) => state.spotsSeen)
  const entrance = useEntrance<HTMLElement>(step, motion)
  if (!draft) return null
  const lapDone = learnedLapComplete(learned, seen)

  const errors = checked ? stepErrors(step, draft) : {}
  const { title, View } = steps[step]
  const following = nextStep(step)
  const preceding = previousStep(step)

  const go = (target: WizardStep, arrival: ViewMotion) => {
    setChecked(false)
    setPlace({ step: target, motion: arrival })
    window.scrollTo(0, 0)
  }

  const forward = () => {
    setChecked(true)
    if (Object.keys(stepErrors(step, draft)).length > 0) return
    if (step === 'lap' && lapDone) {
      setDraft({
        ...draft,
        zones: suggestStations(
          zonesFromSpots(
            startAtLowest(learned.map((spot) => spot.address)),
            draft.zones
          )
        ),
      })
    }
    if (step === 'stops' && settings.data?.saved === false) {
      const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone
      setDraft({
        ...draft,
        schedule: {
          ...draft.schedule,
          time_zone: timeZoneForIana(browserZone),
        },
      })
    }
    if (step === 'schedule') {
      finish.run(async () => {
        await saveSettings({ ...draft })
        go('done', 'push')
      })
      return
    }
    if (following) go(following, 'push')
  }

  const startTheTrain = () =>
    finish.run(async () => {
      await startTimetable()
      onDone()
    })

  const stuck = Object.keys(errors).length > 0

  return (
    <div className="setup">
      <SetupProgress
        step={WIZARD_STEPS.indexOf(step)}
        steps={WIZARD_STEPS.length}
      />
      <main
        ref={entrance}
        className="setup-body"
        style={{ paddingBottom: bar.height || undefined }}
      >
        <h1 className="setup-title">{title}</h1>
        <View
          config={draft}
          errors={errors}
          learned={learned}
          onChange={setDraft}
          onLearned={setLearned}
        />
        {stuck && (
          <p className="setup-problem" role="alert">
            Fix the marked places to go on.
          </p>
        )}
        <ErrorText error={finish.error} />
      </main>
      <SetupBar
        ref={barRef}
        step={step}
        lapDone={lapDone}
        busy={finish.busy}
        onForward={step === 'done' ? startTheTrain : forward}
        onBack={
          step === 'done'
            ? onDone
            : preceding
              ? () => go(preceding, 'pop')
              : onSkip
        }
        backLabel={
          step === 'done' ? 'Not now' : preceding ? 'Back' : 'Skip setup'
        }
      />
    </div>
  )
}
