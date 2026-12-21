/* SPDX-License-Identifier: GPL-3.0-or-later */
import classNames from '../../utils/classNames'
import type { SelectFieldProps } from './SelectField'

/** The system's own select, for touch screens. */
export default function NativeSelect({
  label,
  value,
  options,
  className,
  onChange,
}: SelectFieldProps) {
  return (
    <select
      className={classNames('ui-select', className)}
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
