/* SPDX-License-Identifier: GPL-3.0-or-later */
import { m, useIsPresent } from 'motion/react'
import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react'

import classNames from '../../utils/classNames'
import pageVariants, {
  type PageChange,
  type PageMotion,
} from '../../utils/pageVariants'
import './routePage.css'

export interface RoutePageProps {
  motion: PageMotion
  change: PageChange
  className?: string
  children: ReactNode
}

const VARIANTS = {
  slide: pageVariants('slide'),
  sheet: pageVariants('sheet'),
}

/**
 * One page of an app inside Motion's `AnimatePresence`; give the `PageChange` to both, as
 * `change` here and `custom` there. The page scrolls the window while it is shown. When it leaves, it is pinned to
 * the screen where it was, scrolled as the reader left it, so the window can scroll to where the
 * next page was left while the old one animates away on top or underneath.
 */
export default function RoutePage({
  motion: kind,
  change,
  className,
  children,
}: RoutePageProps) {
  const present = useIsPresent()
  const page = useRef<HTMLDivElement>(null)
  const scrolled = useRef(0)

  useEffect(() => {
    if (!present) return
    const remember = () => {
      scrolled.current = window.scrollY
    }
    remember()
    window.addEventListener('scroll', remember, { passive: true })
    return () => window.removeEventListener('scroll', remember)
  }, [present])

  useLayoutEffect(() => {
    const element = page.current
    if (present || !element) return
    element.dataset.leaving = ''
    element.scrollTop = scrolled.current
  }, [present])

  return (
    <m.div
      ref={page}
      className={classNames('ui-route-page', className)}
      variants={VARIANTS[kind]}
      custom={change}
      initial="enter"
      animate="shown"
      exit="exit"
    >
      {children}
    </m.div>
  )
}
