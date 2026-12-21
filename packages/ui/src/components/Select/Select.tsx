/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Ref, SelectHTMLAttributes } from 'react'

import useFieldIds from '../../hooks/useFieldIds'
import classNames from '../../utils/classNames'
import './select.css'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  ref?: Ref<HTMLSelectElement>
  options: SelectOption[]
  onValueChange: (value: string) => void
}

/**
 * A native drop-down list, so phones show their own picker. Inside a `Field` it is labelled by
 * the field.
 */
export default function Select({
  className,
  options,
  onValueChange,
  ...rest
}: SelectProps) {
  const ids = useFieldIds()
  return (
    <select
      id={ids?.control}
      aria-describedby={ids?.note}
      className={classNames('ui-select', className)}
      onChange={(event) => onValueChange(event.target.value)}
      {...rest}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
