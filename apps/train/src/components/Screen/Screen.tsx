/* SPDX-License-Identifier: GPL-3.0-or-later */
import { OfflineNotice } from '@loconet-web-gateway/common'
import type { ReactNode } from 'react'

import useTrain from '../../hooks/useTrain'
import Groups from '../Groups'
import './screen.css'

export interface ScreenProps {
  nav: ReactNode
  children: ReactNode
}

/**
 * A page opened from home: its nav bar, then its lists in a readable column, with a warning under
 * the bar while the gateway is out of reach.
 */
export default function Screen({ nav, children }: ScreenProps) {
  const connection = useTrain((state) => state.connection)
  const synced = useTrain((state) => state.snapshots > 0)
  return (
    <div className="screen">
      {nav}
      <Groups as="main" className="screen-body">
        <OfflineNotice connection={connection} synced={synced} />
        {children}
      </Groups>
    </div>
  )
}
