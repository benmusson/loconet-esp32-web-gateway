/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type LoopSpec, useLoop } from '@loconet-web-gateway/ui'
import { type CSSProperties, type ReactNode, useRef } from 'react'

export interface LoopProps {
  loop: LoopSpec
  className: string
  phase?: number
  active: boolean
  reduced: boolean
  style?: CSSProperties
  children?: ReactNode
}

/**
 * A decoration that moves for ever while it is on screen, such as a skater or a puff of smoke.
 */
export default function Loop({
  loop,
  className,
  phase = 0,
  active,
  reduced,
  style,
  children,
}: LoopProps) {
  const element = useRef<HTMLSpanElement>(null)
  useLoop(element, loop, phase, active, reduced)
  return (
    <span ref={element} className={className} style={style}>
      {children}
    </span>
  )
}
