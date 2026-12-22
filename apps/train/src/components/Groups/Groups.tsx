/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CSSProperties, ReactNode } from 'react'
import './groups.css'

export interface GroupsProps {
  as?: 'div' | 'main'
  className?: string
  style?: CSSProperties
  children: ReactNode
}

/** A page's lists and paragraphs stacked with the one spacing every page uses between groups. */
export default function Groups({
  as: Element = 'div',
  className,
  style,
  children,
}: GroupsProps) {
  return (
    <Element
      className={className ? `groups ${className}` : 'groups'}
      style={style}
    >
      {children}
    </Element>
  )
}
