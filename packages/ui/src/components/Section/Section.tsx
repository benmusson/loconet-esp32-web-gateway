/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import SectionHeader, { type SectionHeaderProps } from '../SectionHeader'
import './section.css'

export interface SectionProps extends SectionHeaderProps {
  children: ReactNode
}

/**
 * A titled part of a page, with actions at the top right.
 */
export default function Section({ children, ...header }: SectionProps) {
  return (
    <section className="ui-section">
      <SectionHeader {...header} />
      {children}
    </section>
  )
}
