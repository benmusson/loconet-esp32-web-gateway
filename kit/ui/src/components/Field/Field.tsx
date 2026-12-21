/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type ReactNode, useId } from 'react'

import { FieldIdsContext } from '../../hooks/useFieldIds'
import classNames from '../../utils/classNames'
import './field.css'

export interface FieldProps {
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
  className?: string
  children: ReactNode
}

/**
 * A label above one control, with an optional hint or error below it. An `Input` inside picks up
 * the label and the hint by itself.
 */
export default function Field({
  label,
  hint,
  error,
  className,
  children,
}: FieldProps) {
  const id = useId()
  const note = error ?? hint
  const ids = {
    control: `${id}-control`,
    note: note ? `${id}-note` : undefined,
  }

  return (
    <div className={classNames('ui-field', className)}>
      <label className="ui-field-label" htmlFor={ids.control}>
        {label}
      </label>
      <FieldIdsContext value={ids}>{children}</FieldIdsContext>
      {note && (
        <span
          id={ids.note}
          className={error ? 'ui-field-error' : 'ui-field-hint'}
        >
          {note}
        </span>
      )}
    </div>
  )
}
