/* SPDX-License-Identifier: GPL-3.0-or-later */
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

import { seconds } from '../../theme/motion'
import classNames from '../../utils/classNames'
import './fadeSwap.css'

export interface FadeSwapProps {
  swapKey: string
  className?: string
  children: ReactNode
}

const QUICK = { duration: seconds('quick'), ease: 'easeOut' } as const

/**
 * Content that cross-fades when `swapKey` changes: the new content rises a little into place
 * while the old fades out in the same spot, so nothing around it moves. With reduced motion it
 * only fades.
 */
export default function FadeSwap({
  swapKey,
  className,
  children,
}: FadeSwapProps) {
  const rise = useReducedMotion() ? 0 : 6
  return (
    <span className={classNames('ui-fade-swap', className)}>
      <AnimatePresence initial={false}>
        <m.span
          key={swapKey}
          className="ui-fade-swap-item"
          initial={{ opacity: 0, y: rise }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -rise * 0.66 }}
          transition={QUICK}
        >
          {children}
        </m.span>
      </AnimatePresence>
    </span>
  )
}
