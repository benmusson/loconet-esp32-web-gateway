/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import { RoutePage, useElementSize } from '@loconet-web-gateway/ui'
import { useMutation } from '@tanstack/react-query'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { useOutletContext } from 'react-router'
import Groups from '../../components/Groups'
import learnedLapComplete from '../../features/setup/utils/learnedLapComplete'
import type { LearnedSpot } from '../../features/setup/utils/learnSpots'
import nextStep, {
  WIZARD_STEPS,
  type WizardStep,
} from '../../features/setup/utils/nextStep'
import previousStep from '../../features/setup/utils/previousStep'
import stepErrors from '../../features/setup/utils/stepErrors'
import type { SetupOutlet } from '../../features/shell/components/App'
import useConfigDraft from '../../hooks/useConfigDraft'
import useSettings from '../../hooks/useSettings'
import useTrain from '../../hooks/useTrain'
import useTrainCommand from '../../hooks/useTrainCommand'
import { saveSettings } from '../../store'
import SetupBar from './SetupBar'
import SetupProgress from './SetupProgress'
import { SETUP_STEPS } from './setupSteps'
import './setup.css'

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

  if (!draft) return null
  const lapDone = learnedLapComplete(learned, seen)

  const errors = checked ? stepErrors(step, draft) : {}
  const plan = SETUP_STEPS[step]
  const { title, View } = plan
  const following = nextStep(step)
  const preceding = previousStep(step)

  function go(target: WizardStep, goingBack: boolean) {
    setChecked(false)
    setPlace({ step: target, back: goingBack })
  }

  const forward = () => {
    setChecked(true)
    if (Object.keys(stepErrors(step, draft)).length > 0) return
    const left =
      plan.leave?.(draft, {
        learned,
        lapDone,
        settingsSaved: settings.data?.saved,
        browserZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }) ?? draft
    if (left !== draft) setDraft(left)
    if (plan.forward === 'save') {
      save.mutate({ ...left })
      return
    }
    if (following) go(following, false)
  }

  const startTheTrain = () => start.mutate('start', { onSuccess: onDone })
  const backs: Record<typeof plan.back, () => void> = {
    skip: onSkip,
    previous: () => preceding && go(preceding, true),
    close: onDone,
  }
  const skipping = !lapDone && plan.skipLabel !== undefined

  const stuck = Object.keys(errors).length > 0
  const change = { back, reduced, instant: false }

  return (
    <div className="setup">
      <AnimatePresence initial={false} custom={change}>
        <RoutePage
          key={step}
          motion="push"
          change={change}
          scrollKey={`setup-${step}`}
        >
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
        forwardLabel={(skipping && plan.skipLabel) || plan.forwardLabel}
        quiet={skipping}
        celebrate={plan.forward === 'start'}
        busy={save.isPending || start.isPending}
        onForward={plan.forward === 'start' ? startTheTrain : forward}
        onBack={backs[plan.back]}
        backLabel={plan.backLabel}
      />
    </div>
  )
}
