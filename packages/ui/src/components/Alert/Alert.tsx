/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import Icon from '../Icon'
import './alert.css'

export type AlertTone = 'info' | 'success' | 'warning' | 'danger'

export interface AlertProps {
  tone?: AlertTone
  title: ReactNode
  children?: ReactNode
  actions?: ReactNode
}

/**
 * A message box. Warnings and dangers are announced to screen readers at once.
 */
export default function Alert({
  tone = 'info',
  title,
  children,
  actions,
}: AlertProps) {
  const urgent = tone === 'warning' || tone === 'danger'
  return (
    <div
      className="ui-alert"
      data-tone={tone}
      role={urgent ? 'alert' : 'status'}
    >
      <Icon
        name={tone === 'success' ? 'check' : 'circleAlert'}
        className="ui-alert-icon"
      />
      <div className="ui-alert-body">
        <div className="ui-alert-title">{title}</div>
        {children && <div className="ui-alert-text">{children}</div>}
      </div>
      {actions && <div className="ui-alert-actions">{actions}</div>}
    </div>
  )
}
