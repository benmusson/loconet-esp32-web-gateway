/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import '../Row/row.css'
import '../Switch/switch.css'

export interface SwitchRowProps {
  label: ReactNode
  detail?: ReactNode
  leading?: ReactNode
  checked: boolean
  disabled?: boolean
  onCheckedChange: (checked: boolean) => void
}

/**
 * A `List` row that is an on/off switch: the label at the start and the switch at the end, and
 * the whole row toggles it.
 */
export default function SwitchRow({
  label,
  detail,
  leading,
  checked,
  disabled,
  onCheckedChange,
}: SwitchRowProps) {
  return (
    <li className="ui-row">
      <button
        type="button"
        role="switch"
        className="ui-row-main"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
      >
        {leading && <span className="ui-row-leading">{leading}</span>}
        <span className="ui-row-body">
          <span className="ui-row-text">
            <span className="ui-row-label">{label}</span>
            {detail && <span className="ui-row-detail">{detail}</span>}
          </span>
          <span className="ui-switch-track" aria-hidden>
            <span className="ui-switch-thumb" />
          </span>
        </span>
      </button>
    </li>
  )
}
