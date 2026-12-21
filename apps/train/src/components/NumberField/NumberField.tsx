/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Field } from '@loconet-web-gateway/ui'

import NumberInput from '../NumberInput'

export interface NumberFieldProps {
  label: string
  value: number
  error?: string
  hint?: string
  min?: number
  max?: number
  onValueChange: (value: number) => void
}

/**
 * A labelled whole-number input. An empty input gives NaN, which validation reports.
 */
export default function NumberField({
  label,
  value,
  error,
  hint,
  min,
  max,
  onValueChange,
}: NumberFieldProps) {
  return (
    <Field label={label} error={error} hint={hint}>
      <NumberInput
        min={min}
        max={max}
        value={value}
        aria-invalid={error ? true : undefined}
        onValueChange={onValueChange}
      />
    </Field>
  )
}
