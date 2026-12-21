/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type ReactNode, useId, useRef } from 'react'
import { mergeProps, usePress, useSwitch, VisuallyHidden } from 'react-aria'
import { useToggleState } from 'react-stately'

import letPressPropagate from '../../utils/letPressPropagate'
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
  const input = useRef<HTMLInputElement>(null)
  const labelId = useId()
  const props = {
    'aria-labelledby': labelId,
    isSelected: checked,
    isDisabled: disabled,
    onChange: onCheckedChange,
  }
  const state = useToggleState(props)
  const { inputProps, labelProps, isSelected, isPressed, isDisabled } =
    useSwitch(props, state, input)
  const { pressProps, isPressed: touched } = usePress({
    isDisabled,
    onPressStart: letPressPropagate,
  })
  return (
    <li className="ui-row">
      <label
        className="ui-row-main"
        data-selected={isSelected || undefined}
        data-pressed={isPressed || touched || undefined}
        data-disabled={isDisabled || undefined}
        {...mergeProps(labelProps, pressProps)}
      >
        <VisuallyHidden>
          <input ref={input} {...inputProps} />
        </VisuallyHidden>
        {leading && <span className="ui-row-leading">{leading}</span>}
        <span className="ui-row-body">
          <span className="ui-row-text">
            <span id={labelId} className="ui-row-label">
              {label}
            </span>
            {detail && <span className="ui-row-detail">{detail}</span>}
          </span>
          <span className="ui-switch-track" aria-hidden>
            <span className="ui-switch-thumb" />
          </span>
        </span>
      </label>
    </li>
  )
}
