/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainFunction } from '@loconet-web-gateway/api'
import { Icon } from '@loconet-web-gateway/ui'
import { Link } from 'react-router'

import './buttonRow.css'

export interface ButtonRowProps {
  button: TrainFunction
  name: string
  href: string
  error?: string
  onLightsChange: (lights: boolean) => void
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
    <li className="ui-row button-row" data-lights={button.lights || undefined}>
      <div className="ui-row-main">
        <button
          type="button"
          className="button-row-lights"
          aria-pressed={button.lights}
          aria-label={`${name} is the lights`}
          onClick={() => onLightsChange(!button.lights)}
        >
          <Icon name="lightbulb" size={18} />
        </button>
        <Link className="ui-row-body button-row-link" to={href}>
          <span className="ui-row-text">
            <span className="ui-row-label">{name}</span>
            <span className="ui-row-detail">
              Button {button.number} ·{' '}
              {button.lights
                ? 'Lights'
                : button.momentary
                  ? 'Hold to use'
                  : 'On and off'}
            </span>
            {error && <span className="ui-row-error">{error}</span>}
          </span>
          <span className="ui-row-accessory" aria-hidden>
            <Icon name="chevronRight" />
          </span>
        </Link>
      </div>
    </li>
  )
}
