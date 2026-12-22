/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import Row from '../Row'

export interface NavigationRowProps {
  label: ReactNode
  detail?: ReactNode
  value?: ReactNode
  leading?: ReactNode
  before?: ReactNode
  error?: ReactNode
  href?: string
  onClick?: () => void
  external?: boolean
  disabled?: boolean
  className?: string
}

/**
 * A list row that opens another page: highlighted while pressed, with a chevron, or an outbound arrow when it
 * leaves the app.
 */
export default function NavigationRow({
  external = false,
  ...row
}: NavigationRowProps) {
  return (
    <Row
      {...row}
      reloadDocument={external}
      accessory={external ? 'external' : 'chevron'}
    />
  )
}
