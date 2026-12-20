import { Alert, Button, useAsyncAction } from '@esp32-web/ui'
import { ErrorText } from '@loconet-gateway/common'
import { type ComponentType, useState } from 'react'

import useConfigDraft from '../../hooks/useConfigDraft'
import { saveSettings } from '../../store'
import nextStep, { WIZARD_STEPS, type WizardStep } from '../../utils/nextStep'
import previousStep from '../../utils/previousStep'
import stepErrors from '../../utils/stepErrors'
import SetupFinish from './SetupFinish'
import SetupStations from './SetupStations'
import SetupTestLap from './SetupTestLap'
import SetupZones, { type SetupStepProps } from './SetupZones'
import './setup.css'

const steps: Record<
  WizardStep,
  { title: string; View: ComponentType<SetupStepProps> }
> = {
  zones: { title: 'Name the zones', View: SetupZones },
  stations: { title: 'Pick the stations', View: SetupStations },
  test: { title: 'Test lap', View: SetupTestLap },
  finish: { title: 'Ready', View: SetupFinish },
}

export interface SetupPageProps {
  onSkip: () => void
  onDone: () => void
}

/**
 * First-time setup: zones, stations, a test lap and guest mode, one step at a time.
 */
export default function SetupPage({ onSkip, onDone }: SetupPageProps) {
  const [draft, setDraft] = useConfigDraft()
  const [step, setStep] = useState<WizardStep>('zones')
  const [checked, setChecked] = useState(false)
  const finish = useAsyncAction()
  if (!draft) return null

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
    if (following) go(following)
    else
      finish.run(async () => {
        await saveSettings(draft)
        onDone()
      })
  }

  return (
    <div className="setup">
      <header className="setup-header">
        <p className="muted">
          Step {WIZARD_STEPS.indexOf(step) + 1} of {WIZARD_STEPS.length}
        </p>
        <h1>{title}</h1>
      </header>
      <View config={draft} errors={errors} onChange={setDraft} />
      {Object.keys(errors).length > 0 && (
        <Alert tone="warning" title="Some fields need fixing">
          They are marked above.
        </Alert>
      )}
      <ErrorText error={finish.error} />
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
          iconEnd={following ? 'arrowRight' : 'check'}
          disabled={finish.busy}
          onClick={forward}
        >
          {following ? 'Continue' : 'Finish'}
        </Button>
      </div>
    </div>
  )
}
