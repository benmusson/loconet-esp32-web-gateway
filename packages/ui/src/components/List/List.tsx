/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import classNames from '../../utils/classNames'
import './list.css'

export interface ListProps {
  header?: ReactNode
  footer?: ReactNode
  className?: string
  children: ReactNode
}

/**
 * An inset grouped list, as in the iPhone's Settings: rows on one rounded surface, a small
 * header above and an explanation below. Its children are `Row`s.
 */
export default function List({
  header,
  footer,
  className,
  children,
}: ListProps) {
  return (
    <section className={classNames('ui-list', className)}>
      {header && <h2 className="ui-list-header">{header}</h2>}
      <ul className="ui-list-rows">{children}</ul>
      {footer && <div className="ui-list-footer">{footer}</div>}
    </section>
  )
}
