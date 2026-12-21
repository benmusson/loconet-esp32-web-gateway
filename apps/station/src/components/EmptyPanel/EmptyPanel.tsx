/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import useGateway from '../../hooks/useGateway'
import StationIcon, { type AnyIconName } from '../StationIcon'
import './emptyPanel.css'

export interface EmptyPanelProps {
  icon: AnyIconName
  title: string
  children?: ReactNode
  actions?: ReactNode
}

/**
 * The placeholder where a list has nothing to show. Before the first snapshot it says the page is
 * waiting for the gateway instead, since the list may not be empty.
 */
export default function EmptyPanel({
  icon,
  title,
  children,
  actions,
}: EmptyPanelProps) {
  const synced = useGateway((state) => state.snapshots > 0)
  return (
    <div className="empty-panel" data-waiting={!synced || undefined}>
      <span className="empty-panel-icon">
        <StationIcon name={icon} size={20} />
      </span>
      <div className="empty-panel-title">
        {synced ? title : 'Waiting for the gateway'}
      </div>
      {synced && children && <div className="empty-panel-text">{children}</div>}
      {synced && actions && (
        <div className="empty-panel-actions">{actions}</div>
      )}
    </div>
  )
}
