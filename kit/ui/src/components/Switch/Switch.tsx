/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import './switch.css'

export interface SwitchProps {
  label: ReactNode
  checked: boolean
  disabled?: boolean
  onCheckedChange: (checked: boolean) => void
}

/**
 * An on/off switch with its label, for settings that take effect as a choice rather than an
 * action.
 */
export default function Switch({
  label,
  checked,
  disabled,
  onCheckedChange,
}: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      className="ui-switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
    >
      <span className="ui-switch-track" aria-hidden>
        <span className="ui-switch-thumb" />
      </span>
      <span className="ui-switch-label">{label}</span>
    </button>
  )
}
