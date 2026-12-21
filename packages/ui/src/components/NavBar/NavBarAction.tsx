/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import useBack from '../../hooks/useBack'

import './navBar.css'

export interface NavBarActionProps {
  href?: string
  back?: boolean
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
  back,
  onClick,
  disabled,
  strong,
  children,
}: NavBarActionProps) {
  const goBack = useBack()
  if (href && !disabled) {
    return (
      <Link
        className="ui-navbar-action"
        to={href}
        data-strong={strong || undefined}
        onClick={(event) => {
          if (!back) return
          event.preventDefault()
          goBack(href)
        }}
      >
        {children}
      </Link>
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
