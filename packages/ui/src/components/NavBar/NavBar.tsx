/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import useBack from '../../hooks/useBack'
import useSafeArea from '../../hooks/useSafeArea'
import useScrolledPast from '../../hooks/useScrolledPast'
import Icon from '../Icon'
import './navBar.css'

const BAR_HEIGHT = 44

export interface NavBarBack {
  label: string
  href: string
}

export interface NavBarProps {
  title: string
  back?: NavBarBack
  leading?: ReactNode
  trailing?: ReactNode
  large?: boolean
}

/**
 * The bar along the top of a page, as on the iPhone: a back chevron with the previous page's
 * title (or other leading actions), the title, and trailing actions. A `large` title sits under
 * the bar and moves into it as the page scrolls; the bar turns to frosted glass once anything
 * scrolls under it.
 */
export default function NavBar({
  title,
  back,
  leading,
  trailing,
  large = false,
}: NavBarProps) {
  const safe = useSafeArea()
  const goBack = useBack()
  const [watch, scrolled] = useScrolledPast<HTMLElement>(safe.top + BAR_HEIGHT)
  const Title = large ? 'span' : 'h1'

  return (
    <>
      <header
        className="ui-navbar"
        data-scrolled={scrolled || undefined}
        data-large={large || undefined}
      >
        <div className="ui-navbar-side">
          {back ? (
            <Link
              className="ui-navbar-back"
              to={back.href}
              onClick={(event) => {
                event.preventDefault()
                goBack(back.href)
              }}
            >
              <Icon name="chevronLeft" size={26} />
              <span className="ui-navbar-back-label">{back.label}</span>
            </Link>
          ) : (
            leading
          )}
        </div>
        <Title className="ui-navbar-title" aria-hidden={large || undefined}>
          {title}
        </Title>
        <div className="ui-navbar-side" data-side="trailing">
          {trailing}
        </div>
      </header>
      {large ? (
        <h1 ref={watch} className="ui-navbar-large">
          {title}
        </h1>
      ) : (
        <div ref={watch} className="ui-navbar-edge" aria-hidden />
      )}
    </>
  )
}
