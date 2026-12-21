/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'

import './navBar.css'

export interface NavBarActionProps {
  href?: string
  onClick?: () => void
  disabled?: boolean
  strong?: boolean
  children: ReactNode
}

/**
 * A text button for a `NavBar`, such as Cancel, Done or Save. A `strong` action is the one that
 * finishes the page.
 */
export default function NavBarAction({
  href,
  onClick,
  disabled,
  strong,
  children,
}: NavBarActionProps) {
  if (href) {
    return (
      <a
        className="ui-navbar-action"
        href={disabled ? undefined : href}
        aria-disabled={disabled || undefined}
        data-strong={strong || undefined}
      >
        {children}
      </a>
    )
  }
  return (
    <button
      type="button"
      className="ui-navbar-action"
      disabled={disabled}
      data-strong={strong || undefined}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
