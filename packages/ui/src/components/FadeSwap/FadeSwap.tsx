/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type ReactNode, useState } from 'react'

import classNames from '../../utils/classNames'
import './fadeSwap.css'

export interface FadeSwapProps {
  swapKey: string
  className?: string
  children: ReactNode
}

interface Shown {
  key: string
  node: ReactNode
}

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
  const [shown, setShown] = useState<Shown>({ key: swapKey, node: children })
  const [leaving, setLeaving] = useState<Shown | null>(null)
  const [changed, setChanged] = useState(false)
  if (shown.key !== swapKey) {
    setChanged(true)
    setLeaving(shown)
    setShown({ key: swapKey, node: children })
  }
  return (
    <span className={classNames('ui-fade-swap', className)}>
      {leaving && (
        <span
          key={`${leaving.key}-leaving`}
          className="ui-fade-swap-item"
          data-leaving
          aria-hidden
          onAnimationEnd={() => setLeaving(null)}
        >
          {leaving.node}
        </span>
      )}
      <span
        key={swapKey}
        className="ui-fade-swap-item"
        data-entering={changed || undefined}
      >
        {children}
      </span>
    </span>
  )
}
