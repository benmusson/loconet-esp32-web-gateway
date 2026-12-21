/* SPDX-License-Identifier: GPL-3.0-or-later */
import useRepeatPress from '../../hooks/useRepeatPress'
import stepValue, { type StepRange } from '../../utils/stepValue'
import Icon from '../Icon'
import './stepper.css'

export interface StepperProps extends StepRange {
  label: string
  value: number
  unit?: string
  invalid?: boolean
  onValueChange: (value: number) => void
}

function readNumber(text: string): number {
  const digits = text.trim()
  return digits === '' ? Number.NaN : Number(digits)
}

/**
 * A whole number between a minus and a plus, with its unit after it, such as "15 s". Holding
 * minus or plus keeps stepping, faster the longer it is held, and the number can be typed too.
 * An empty number gives NaN, for validation to report.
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
  const range = { min, max, step }
  const known = Number.isFinite(value)
  const text = known ? String(value) : ''
  const less = useRepeatPress(() => onValueChange(stepValue(value, -1, range)))
  const more = useRepeatPress(() => onValueChange(stepValue(value, 1, range)))

  return (
    <fieldset
      className="ui-stepper"
      aria-label={label}
      data-invalid={invalid || undefined}
    >
      <button
        type="button"
        className="ui-stepper-button"
        aria-label="Less"
        disabled={known && value <= min}
        {...less}
      >
        <Icon name="minus" size={20} />
      </button>
      <label className="ui-stepper-value">
        <input
          className="ui-stepper-input"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          enterKeyHint="done"
          autoComplete="off"
          aria-label={label}
          aria-invalid={invalid || undefined}
          value={text}
          style={{ width: `${Math.max(1, text.length)}ch` }}
          onChange={(event) => onValueChange(readNumber(event.target.value))}
        />
        {unit && <span className="ui-stepper-unit">{unit}</span>}
      </label>
      <button
        type="button"
        className="ui-stepper-button"
        aria-label="More"
        disabled={known && value >= max}
        {...more}
      >
        <Icon name="plus" size={20} />
      </button>
    </fieldset>
  )
}
