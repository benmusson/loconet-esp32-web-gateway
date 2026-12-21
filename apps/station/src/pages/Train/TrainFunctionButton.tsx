/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainFunction } from '@loconet-web-gateway/api'
import { useMomentaryPress } from '@loconet-web-gateway/ui'

export interface TrainFunctionButtonProps {
  button: TrainFunction
  on: boolean
  onChange: (on: boolean) => void
}

/**
 * A named train function: held for momentary ones like a horn, pressed on and off for others.
 */
export default function TrainFunctionButton({
  button,
  on,
  onChange,
}: TrainFunctionButtonProps) {
  const { pressProps } = useMomentaryPress(onChange)
  const handlers = button.momentary
    ? pressProps
    : { onClick: () => onChange(!on) }

  return (
    <button
      type="button"
      className="train-button"
      aria-pressed={on}
      data-momentary={button.momentary || undefined}
      {...handlers}
    >
      <span className="train-button-label">{button.label}</span>
      <span className="train-button-hint">
        F{button.number} · {button.momentary ? 'hold' : on ? 'on' : 'off'}
      </span>
    </button>
  )
}
