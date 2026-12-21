/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button, Icon } from '@loconet-web-gateway/ui'
import type { Ref } from 'react'

import type { WizardStep } from '../../features/setup/utils/nextStep'

export interface SetupBarProps {
  ref: Ref<HTMLDivElement>
  step: WizardStep
  lapDone: boolean
  busy: boolean
  backLabel: string
  onForward: () => void
  onBack: () => void
}

function forwardLabel(step: WizardStep, lapDone: boolean): string {
  if (step === 'welcome') return 'Get started'
  if (step === 'lap' && !lapDone) return 'Skip the lap'
  if (step === 'schedule') return 'Save'
  if (step === 'done') return 'Start the train'
  return 'Continue'
}

/**
 * The bar pinned above the home indicator: Continue, full width, and the way back under it.
 * Skipping the learning lap is offered quietly while the lap has not been driven.
 */
export default function SetupBar({
  ref,
  step,
  lapDone,
  busy,
  backLabel,
  onForward,
  onBack,
}: SetupBarProps) {
  const quiet = step === 'lap' && !lapDone
  return (
    <div ref={ref} className="setup-bar">
      <div className="setup-bar-inner">
        <Button
          className="setup-forward"
          variant={quiet ? 'secondary' : 'primary'}
          block
          disabled={busy}
          onClick={onForward}
        >
          {step === 'done' && <Icon name="sparkles" size={22} />}
          {forwardLabel(step, lapDone)}
        </Button>
        <Button
          className="setup-back"
          variant="ghost"
          size="sm"
          block
          disabled={busy}
          onClick={onBack}
        >
          {backLabel}
        </Button>
      </div>
    </div>
  )
}
