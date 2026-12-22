/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import Row from '../Row'

export interface ActionRowProps {
  label: ReactNode
  detail?: ReactNode
  leading?: ReactNode
  error?: ReactNode
  onClick: () => void
  tone?: 'accent' | 'danger'
  checked?: boolean
  expanded?: boolean
  disabled?: boolean
  className?: string
}

/**
 * A list row that does something here: highlighted while pressed, its label in the accent colour, or red for
 * something that removes. A row that picks one of several (`checked`) or shows more (`expanded`) keeps a plain
 * label with a check or a disclosure arrow.
 */
export default function ActionRow({
  tone = 'accent',
  checked,
  expanded,
  ...row
}: ActionRowProps) {
  const choice = checked !== undefined
  const disclosure = expanded !== undefined
  return (
    <Row
      {...row}
      tone={choice || disclosure ? undefined : tone}
      checked={checked}
      expanded={expanded}
      accessory={choice ? 'check' : disclosure ? 'expand' : undefined}
    />
  )
}
