/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button, Icon } from '@loconet-web-gateway/ui'
import type { Ref } from 'react'

export interface SetupBarProps {
  ref: Ref<HTMLDivElement>
  forwardLabel: string
  quiet: boolean
  celebrate: boolean
  busy: boolean
  backLabel: string
  onForward: () => void
  onBack: () => void
}

/**
 * The bar pinned above the home indicator: Continue, full width, and the way back under it.
 * Skipping the learning lap is offered quietly while the lap has not been driven.
 */
export default function SetupBar({
  ref,
  forwardLabel,
  quiet,
  celebrate,
  busy,
  backLabel,
  onForward,
  onBack,
}: SetupBarProps) {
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
          {celebrate && <Icon name="sparkles" size={22} />}
          {forwardLabel}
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
