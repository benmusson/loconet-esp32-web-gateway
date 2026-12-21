/* SPDX-License-Identifier: GPL-3.0-or-later */
import { hashFor } from '@loconet-web-gateway/ui'
import type { ReactNode } from 'react'

import StationIcon, { type AnyIconName } from '../../components/StationIcon'

export interface PanelProps {
  title: string
  icon: AnyIconName
  page: string
  status?: ReactNode
  span?: 'wide' | 'full'
  children: ReactNode
}

/**
 * One panel of the overview, with a link to its full page.
 */
export default function Panel({
  title,
  icon,
  page,
  status,
  span,
  children,
}: PanelProps) {
  return (
    <section className="panel" data-span={span}>
      <header className="panel-header">
        <StationIcon name={icon} size={15} />
        <h2 className="panel-title">{title}</h2>
        <span className="panel-status">{status}</span>
        <a className="panel-link" href={hashFor(page)}>
          Open
          <StationIcon name="chevronRight" size={14} />
        </a>
      </header>
      <div className="panel-body">{children}</div>
    </section>
  )
}
