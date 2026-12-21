/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainFunction } from '@loconet-web-gateway/api'
import { Icon, useMomentaryPress } from '@loconet-web-gateway/ui'

import functionIcon from '../../../../utils/functionIcon'
import holdHint from '../../utils/holdHint'

export interface FunctionButtonProps {
  button: TrainFunction
  on: boolean
  onChange: (on: boolean) => void
  quick?: boolean
  unavailable?: boolean
}

/**
 * One big function button with an icon: a toggle that glows while on, or for momentary
 * functions a button that acts while held, with a little bounce. Without track power it shows as
 * unavailable. A quick button is the small version, without the hint, for the phone's action
 * bar.
 */
export default function FunctionButton({
  button,
  on,
  onChange,
  quick = false,
  unavailable = false,
}: FunctionButtonProps) {
  const press = useMomentaryPress(onChange)
  const content = (
    <>
      <span className="function-button-icon">
        <Icon name={functionIcon(button.label)} size={quick ? 22 : 26} />
      </span>
      <span className="function-button-label">{button.label}</span>
      {!quick && (
        <span className="function-button-hint">
          {unavailable
            ? 'No power'
            : button.momentary
              ? holdHint(button.label)
              : on
                ? 'On'
                : 'Off'}
        </span>
      )}
    </>
  )
  const handlers = button.momentary ? press : { onClick: () => onChange(!on) }
  return (
    <button
      type="button"
      className="function-button"
      data-momentary={button.momentary || undefined}
      aria-pressed={on && !unavailable}
      disabled={unavailable}
      {...handlers}
    >
      {content}
    </button>
  )
}
