/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useRef } from 'react'

import useTwinkle from '../../hooks/useTwinkle'
import './christmasLights.css'

/**
 * A string of twinkling lights along the bottom edge of its positioned parent, such as a sticky
 * header. Purely decorative; it holds still when the user asks for reduced motion.
 */
export default function ChristmasLights() {
  const first = useRef<HTMLSpanElement>(null)
  const second = useRef<HTMLSpanElement>(null)
  useTwinkle(first, 0)
  useTwinkle(second, 0.5)
  return (
    <div className="christmas-lights" aria-hidden>
      <span ref={first} className="christmas-lights-red-green" />
      <span ref={second} className="christmas-lights-gold-blue" />
    </div>
  )
}
