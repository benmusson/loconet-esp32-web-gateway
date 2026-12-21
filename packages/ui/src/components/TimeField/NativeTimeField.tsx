/* SPDX-License-Identifier: GPL-3.0-or-later */
import classNames from '../../utils/classNames'
import timeText from '../../utils/timeText'
import type { TimeFieldProps } from './TimeField'

/**
 * The time as text sized to fit it, with the system's time input laid invisibly over it, so a tap
 * opens the system's picker and the time is never cut short.
 */
export default function NativeTimeField({
  label,
  value,
  invalid,
  className,
  onChange,
}: TimeFieldProps) {
  return (
    <span
      className={classNames('ui-time-field', className)}
      data-invalid={invalid || undefined}
    >
      <span className="ui-time-field-text" aria-hidden>
        {timeText(value)}
      </span>
      <input
        className="ui-time-field-native"
        type="time"
        aria-label={label}
        aria-invalid={invalid || undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </span>
  )
}
