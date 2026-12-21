/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { InputHTMLAttributes, Ref } from 'react'

import useFieldIds from '../../hooks/useFieldIds'
import classNames from '../../utils/classNames'
import './input.css'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: Ref<HTMLInputElement>
}

/**
 * A text, number, password or file input. Inside a `Field` it is labelled by the field.
 */
export default function Input({ className, ...rest }: InputProps) {
  const ids = useFieldIds()
  return (
    <input
      id={ids?.control}
      aria-describedby={ids?.note}
      className={classNames('ui-input', className)}
      {...rest}
    />
  )
}
