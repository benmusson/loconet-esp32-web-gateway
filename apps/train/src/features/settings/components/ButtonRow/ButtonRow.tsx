/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainFunction } from '@loconet-web-gateway/api'
import { Icon, NavigationRow } from '@loconet-web-gateway/ui'

import './buttonRow.css'

export interface ButtonRowProps {
  button: TrainFunction
  name: string
  href: string
  error?: string
  onLightsChange: (lights: boolean) => void
}

function use(button: TrainFunction): string {
  if (button.lights) return 'Lights'
  return button.momentary ? 'Hold to use' : 'On and off'
}

/**
 * One of the train's buttons as a list row: a bulb at the start to make it the lights, then its
 * label, which button on the train it is and whether it is held or toggled, opening its own page.
 */
export default function ButtonRow({
  button,
  name,
  href,
  error,
  onLightsChange,
}: ButtonRowProps) {
  return (
    <NavigationRow
      className="button-row"
      before={
        <button
          type="button"
          className="button-row-lights"
          aria-pressed={button.lights}
          aria-label={`${name} is the lights`}
          onClick={() => onLightsChange(!button.lights)}
        >
          <Icon name="lightbulb" size={18} />
        </button>
      }
      label={name}
      detail={`Button ${button.number} · ${use(button)}`}
      error={error}
      href={href}
    />
  )
}
