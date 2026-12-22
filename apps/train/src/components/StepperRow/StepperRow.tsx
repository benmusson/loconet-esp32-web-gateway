/* SPDX-License-Identifier: GPL-3.0-or-later */
import { FieldRow, Stepper } from '@loconet-web-gateway/ui'
import type { ReactNode } from 'react'

import type { Range } from '../../utils/configLimits'

export interface StepperRowProps {
  label: string
  detail?: ReactNode
  value: number
  range: Range
  step?: number
  unit?: string
  error?: string
  onValueChange: (value: number) => void
}

/**
 * A list row for a whole-number setting: its name, then the number with its unit between minus
 * and plus, and what is wrong with it under the name.
 */
export default function StepperRow({
  label,
  detail,
  value,
  range,
  step,
  unit,
  error,
  onValueChange,
}: StepperRowProps) {
  return (
    <FieldRow group label={label} detail={detail} error={error}>
      <Stepper
        label={label}
        value={value}
        min={range.min}
        max={range.max}
        step={step}
        unit={unit}
        invalid={Boolean(error)}
        onValueChange={onValueChange}
      />
    </FieldRow>
  )
}
