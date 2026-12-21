/* SPDX-License-Identifier: GPL-3.0-or-later */

import { ErrorText } from '@loconet-web-gateway/common'
import { Alert, Button, Icon, useAsyncAction } from '@loconet-web-gateway/ui'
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
import SetupDone from './SetupDone'
import SetupHours from './SetupHours'
import SetupLap from './SetupLap'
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
  hours: { title: 'Opening hours', View: SetupHours },
  done: { title: 'All set', View: SetupDone },
}

export interface SetupPageProps {
  onSkip: () => void
  onDone: () => void
}

/**
 * The first-time setup, one friendly step at a time: welcome, put the train on the track, learn
 * the way round on one lap, name the places and pick the stations, set the opening hours, and
 * start the trains.
 */
export default function SetupPage({ onSkip, onDone }: SetupPageProps) {
  const settings = useSettings()
  const [draft, setDraft] = useConfigDraft()
  const [step, setStep] = useState<WizardStep>('welcome')
  const [learned, setLearned] = useState<LearnedSpot[]>([])
  const [checked, setChecked] = useState(false)
  const finish = useAsyncAction()
  const seen = useTrain((state) => state.spotsSeen)
  if (!draft) return null
  const lapDone = learnedLapComplete(learned, seen)

  const errors = checked ? stepErrors(step, draft) : {}
  const { title, View } = steps[step]
  const following = nextStep(step)
  const preceding = previousStep(step)

  const go = (target: WizardStep) => {
    setChecked(false)
    setStep(target)
    window.scrollTo(0, 0)
  }

  const forward = () => {
    setChecked(true)
    if (Object.keys(stepErrors(step, draft)).length > 0) return
    if (step === 'lap') {
      if (lapDone) {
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
    }
    if (step === 'stops' && settings.data?.saved === false) {
      const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone
      setDraft({
        ...draft,
        hours: {
          ...draft.hours,
          time_zone: timeZoneForIana(browserZone),
        },
      })
    }
    if (step === 'hours') {
      finish.run(async () => {
        await saveSettings({ ...draft })
        go('done')
      })
      return
    }
    if (following) go(following)
  }

  const startTheTrains = () =>
    finish.run(async () => {
      await startTimetable()
      onDone()
    })

  return (
    <div className="setup">
      <header className="setup-header">
        <p className="muted">
          Step {WIZARD_STEPS.indexOf(step) + 1} of {WIZARD_STEPS.length}
        </p>
        <h1>{title}</h1>
      </header>
      <View
        config={draft}
        errors={errors}
        learned={learned}
        onChange={setDraft}
        onLearned={setLearned}
      />
      {Object.keys(errors).length > 0 && (
        <Alert tone="warning" title="Some fields need fixing">
          They are marked above.
        </Alert>
      )}
      <ErrorText error={finish.error} />
      {step === 'done' ? (
        <div className="setup-finale">
          <Button
            className="setup-start"
            size="lg"
            variant="primary"
            block
            disabled={finish.busy}
            onClick={startTheTrains}
          >
            <Icon name="sparkles" size={24} />
            Start the trains
          </Button>
          <Button variant="ghost" onClick={onDone}>
            Not now, go to the station
          </Button>
        </div>
      ) : (
        <div className="setup-nav">
          {preceding ? (
            <Button size="lg" icon="arrowLeft" onClick={() => go(preceding)}>
              Back
            </Button>
          ) : (
            <Button size="lg" variant="ghost" onClick={onSkip}>
              Skip setup
            </Button>
          )}
          <Button
            size="lg"
            variant="primary"
            iconEnd="arrowRight"
            disabled={finish.busy}
            onClick={forward}
          >
            {step === 'welcome'
              ? "Let's start"
              : step === 'hours'
                ? 'Save'
                : step === 'lap' && !lapDone
                  ? 'Skip the lap'
                  : 'Continue'}
          </Button>
        </div>
      )}
    </div>
  )
}
