/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import { RoutePage, useElementSize } from '@loconet-web-gateway/ui'
import { useMutation } from '@tanstack/react-query'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { type ComponentType, useLayoutEffect, useState } from 'react'
import { useOutletContext } from 'react-router'
import Groups from '../../components/Groups'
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
import type { SetupOutlet } from '../../features/shell/components/App'
import useConfigDraft from '../../hooks/useConfigDraft'
import useSettings from '../../hooks/useSettings'
import useTrain from '../../hooks/useTrain'
import useTrainCommand from '../../hooks/useTrainCommand'
import { saveSettings } from '../../store'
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

/**
 * The first-time setup, full screen and one friendly step at a time: welcome, put the train on
 * the track, learn the way round on one lap, name the places and pick the stations, set the
 * schedule, and start the train. Back and Continue stay at the bottom, in reach of a thumb.
 */
export default function SetupPage() {
  const { onSkip, onDone } = useOutletContext<SetupOutlet>()
  const settings = useSettings()
  const [draft, setDraft] = useConfigDraft()
  const [{ step, back }, setPlace] = useState<{
    step: WizardStep
    back: boolean
  }>({ step: 'welcome', back: false })
  const reduced = useReducedMotion() ?? false
  const [learned, setLearned] = useState<LearnedSpot[]>([])
  const [checked, setChecked] = useState(false)
  const [barRef, bar] = useElementSize<HTMLDivElement>()
  const save = useMutation({
    mutationFn: saveSettings,
    onSuccess: () => go('done', false),
  })
  const start = useTrainCommand()
  const seen = useTrain((state) => state.spotsSeen)

  useLayoutEffect(() => {
    if (step) window.scrollTo(0, 0)
  }, [step])

  if (!draft) return null
  const lapDone = learnedLapComplete(learned, seen)

  const errors = checked ? stepErrors(step, draft) : {}
  const { title, View } = steps[step]
  const following = nextStep(step)
  const preceding = previousStep(step)

  function go(target: WizardStep, goingBack: boolean) {
    setChecked(false)
    setPlace({ step: target, back: goingBack })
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
      save.mutate({ ...draft })
      return
    }
    if (following) go(following, false)
  }

  const startTheTrain = () => start.mutate('start', { onSuccess: onDone })

  const stuck = Object.keys(errors).length > 0
  const change = { back, reduced, instant: false }

  return (
    <div className="setup">
      <AnimatePresence initial={false} custom={change}>
        <RoutePage key={step} motion="push" change={change}>
          <SetupProgress
            step={WIZARD_STEPS.indexOf(step)}
            steps={WIZARD_STEPS.length}
          />
          <Groups
            as="main"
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
            <ErrorText error={save.error ?? start.error} />
          </Groups>
        </RoutePage>
      </AnimatePresence>
      <SetupBar
        ref={barRef}
        step={step}
        lapDone={lapDone}
        busy={save.isPending || start.isPending}
        onForward={step === 'done' ? startTheTrain : forward}
        onBack={
          step === 'done'
            ? onDone
            : preceding
              ? () => go(preceding, true)
              : onSkip
        }
        backLabel={
          step === 'done' ? 'Not now' : preceding ? 'Back' : 'Skip setup'
        }
      />
    </div>
  )
}
