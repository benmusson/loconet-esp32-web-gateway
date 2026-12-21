/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type ReactNode, type RefObject, useRef } from 'react'
import {
  type AriaButtonProps,
  mergeProps,
  useButton,
  useLocale,
  useNumberField,
} from 'react-aria'
import { useNumberFieldState } from 'react-stately'

import letPressPropagate from '../../utils/letPressPropagate'
import Icon from '../Icon'
import './stepper.css'

export interface StepperProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  invalid?: boolean
  onValueChange: (value: number) => void
}

const WHOLE_NUMBER: Intl.NumberFormatOptions = {
  useGrouping: false,
  maximumFractionDigits: 0,
}

function StepButton({
  props,
  label,
  children,
}: {
  props: AriaButtonProps
  label: string
  children: ReactNode
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const { buttonProps, isPressed } = useButton(
    mergeProps(props, { onPressStart: letPressPropagate }),
    ref
  )
  return (
    <button
      ref={ref as RefObject<HTMLButtonElement>}
      className="ui-stepper-button"
      data-pressed={isPressed || undefined}
      {...mergeProps(buttonProps, { 'aria-label': label })}
    >
      {children}
    </button>
  )
}

/**
 * A whole number between a minus and a plus, with its unit after it, such as "15 s". Holding
 * minus or plus keeps stepping, and the number can be typed too, taking effect when the field is
 * left. An empty number gives NaN, for validation to report.
 */
export default function Stepper({
  label,
  value,
  unit,
  min,
  max,
  step,
  invalid,
  onValueChange,
}: StepperProps) {
  const input = useRef<HTMLInputElement>(null)
  const { locale } = useLocale()
  const field = {
    'aria-label': label,
    value,
    minValue: min,
    maxValue: max,
    step,
    isInvalid: invalid,
    isWheelDisabled: true,
    formatOptions: WHOLE_NUMBER,
    commitBehavior: 'validate' as const,
    onChange: onValueChange,
  }
  const state = useNumberFieldState({ ...field, locale })
  const { groupProps, inputProps, incrementButtonProps, decrementButtonProps } =
    useNumberField(field, state, input)
  const text = String(inputProps.value ?? '')

  return (
    <fieldset
      className="ui-stepper"
      aria-label={label}
      data-invalid={invalid || undefined}
      {...groupProps}
    >
      <StepButton props={decrementButtonProps} label="Less">
        <Icon name="minus" size={20} />
      </StepButton>
      <label className="ui-stepper-value">
        <input
          ref={input}
          className="ui-stepper-input"
          enterKeyHint="done"
          style={{ width: `${Math.max(1, text.length)}ch` }}
          {...inputProps}
        />
        {unit && <span className="ui-stepper-unit">{unit}</span>}
      </label>
      <StepButton props={incrementButtonProps} label="More">
        <Icon name="plus" size={20} />
      </StepButton>
    </fieldset>
  )
}
