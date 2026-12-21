/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import StationIcon, { type AnyIconName } from '../StationIcon'
import './stat.css'

export interface StatProps {
  label: string
  value: ReactNode
  detail?: ReactNode
  icon?: AnyIconName
  tone?: 'success' | 'warning' | 'danger' | 'info'
  meter?: number
}

/**
 * One figure with its label, a line of detail and an optional meter from 0 to 1.
 */
export default function Stat({
  label,
  value,
  detail,
  icon,
  tone,
  meter,
}: StatProps) {
  return (
    <div className="stat" data-tone={tone}>
      <div className="stat-label">
        {icon && <StationIcon name={icon} size={14} />}
        {label}
      </div>
      <div className="stat-value">{value}</div>
      {meter !== undefined && (
        <div className="stat-meter" aria-hidden>
          <span style={{ translate: `${Math.round(meter * 100) - 100}% 0` }} />
        </div>
      )}
      {detail && <div className="stat-detail">{detail}</div>}
    </div>
  )
}
