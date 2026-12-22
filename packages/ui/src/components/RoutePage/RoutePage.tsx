/* SPDX-License-Identifier: GPL-3.0-or-later */
import { m } from 'motion/react'
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'

import classNames from '../../utils/classNames'
import pageVariants, {
  type PageChange,
  type PageMotion,
} from '../../utils/pageVariants'
import './routePage.css'

export interface RoutePageProps {
  motion: PageMotion
  change: PageChange
  scrollKey?: string
  className?: string
  children: ReactNode
}

const VARIANTS = {
  push: pageVariants('push'),
  sheet: pageVariants('sheet'),
}

const scrolledTo = new Map<string, number>()

/**
 * One page of an app inside Motion's `AnimatePresence`; give the `PageChange` to both, as `change` here and `custom`
 * there. The page fills the screen and scrolls itself, so the window never scrolls: Safari's toolbars hold still
 * and nothing changes size while pages move, and a page dragged past its ends stays on screen. Coming back to a
 * page in the history, or to the same `scrollKey`, returns it to where it was scrolled.
 */
export default function RoutePage({
  motion: kind,
  change,
  scrollKey,
  className,
  children,
}: RoutePageProps) {
  const page = useRef<HTMLDivElement>(null)
  const location = useLocation().key
  const [key] = useState(scrollKey ?? location)

  useLayoutEffect(() => {
    const element = page.current
    if (!element) return
    element.scrollTop = scrolledTo.get(key) ?? 0
    const remember = () => scrolledTo.set(key, element.scrollTop)
    element.addEventListener('scroll', remember, { passive: true })
    return () => element.removeEventListener('scroll', remember)
  }, [key])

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
