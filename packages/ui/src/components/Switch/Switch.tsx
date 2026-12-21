/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useRef } from 'react'
import { useSwitch, VisuallyHidden } from 'react-aria'
import { useToggleState } from 'react-stately'

import classNames from '../../utils/classNames'
import './switch.css'

export interface SwitchProps {
  label: string
  checked: boolean
  disabled?: boolean
  className?: string
  onCheckedChange: (checked: boolean) => void
}

/**
 * An on/off switch on its own, named by `label` for screen readers.
 */
export default function Switch({
  label,
  checked,
  disabled,
  className,
  onCheckedChange,
}: SwitchProps) {
  const input = useRef<HTMLInputElement>(null)
  const props = {
    'aria-label': label,
    isSelected: checked,
    isDisabled: disabled,
    onChange: onCheckedChange,
  }
  const state = useToggleState(props)
  const { inputProps, labelProps, isSelected } = useSwitch(props, state, input)
  return (
    <label
      className={classNames('ui-switch', className)}
      data-selected={isSelected || undefined}
      {...labelProps}
    >
      <VisuallyHidden>
        <input ref={input} {...inputProps} />
      </VisuallyHidden>
      <span className="ui-switch-track" aria-hidden>
        <span className="ui-switch-thumb" />
      </span>
    </label>
  )
}
