import type { ReactNode } from 'react'

import './checkbox.css'

export interface CheckboxProps {
  label: ReactNode
  checked: boolean
  disabled?: boolean
  onCheckedChange: (checked: boolean) => void
}

/**
 * A checkbox with its label.
 */
export default function Checkbox({
  label,
  checked,
  disabled,
  onCheckedChange,
}: CheckboxProps) {
  return (
    <label className="ui-checkbox">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onCheckedChange(event.target.checked)}
      />
      {label}
    </label>
  )
}
