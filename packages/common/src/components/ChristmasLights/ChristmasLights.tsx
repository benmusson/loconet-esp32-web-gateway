/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  type LoopSpec,
  REDUCED_MOTION_QUERY,
  useLoop,
  useMediaQuery,
} from '@loconet-web-gateway/ui'
import { useRef } from 'react'

import './christmasLights.css'

const TWINKLE: LoopSpec = {
  keyframes: [{ opacity: 1 }, { opacity: 0.45 }],
  duration: 800,
  easing: 'ease-in-out',
  alternate: true,
}

/**
 * A string of twinkling lights along the bottom edge of its positioned parent, such as a sticky
 * header. Purely decorative; it holds still when the user asks for reduced motion.
 */
export default function ChristmasLights() {
  const first = useRef<HTMLSpanElement>(null)
  const second = useRef<HTMLSpanElement>(null)
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY)
  useLoop(first, TWINKLE, 0, true, reduced)
  useLoop(second, TWINKLE, 1, true, reduced)
  return (
    <div className="christmas-lights" aria-hidden>
      <span ref={first} className="christmas-lights-red-green" />
      <span ref={second} className="christmas-lights-gold-blue" />
    </div>
  )
}
