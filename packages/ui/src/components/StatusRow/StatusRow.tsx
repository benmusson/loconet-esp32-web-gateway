/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import Row from '../Row'

export interface StatusRowProps {
  label?: ReactNode
  detail?: ReactNode
  value?: ReactNode
  leading?: ReactNode
  error?: ReactNode
  className?: string
  children?: ReactNode
}

/** A list row that only tells: a label and a plain value, with no press state and nothing to focus. */
export default function StatusRow(row: StatusRowProps) {
  return <Row {...row} />
}
