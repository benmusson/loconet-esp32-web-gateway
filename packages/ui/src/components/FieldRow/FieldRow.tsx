/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import Row from '../Row'

export interface FieldRowProps {
  label?: ReactNode
  detail?: ReactNode
  leading?: ReactNode
  error?: ReactNode
  className?: string
  group?: boolean
  children: ReactNode
}

/**
 * A list row holding a control with its name at the start. For one text box, select or switch a tap on the name
 * focuses it; a `group` of controls, such as a stepper's buttons, keeps the name apart.
 */
export default function FieldRow({ group = false, ...row }: FieldRowProps) {
  return <Row {...row} field={!group && row.label !== undefined} />
}
