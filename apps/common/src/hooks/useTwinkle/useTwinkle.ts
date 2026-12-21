/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type RefObject, useEffect } from 'react'

const TWINKLE: Keyframe[] = [{ opacity: 1 }, { opacity: 0.45 }]
const PERIOD_MS = 800

/**
 * Fade an element down and up for ever with the Web Animations API, which the compositor plays
 * on its own and which fires no events to wake the page. Holds still with reduced motion.
 * @param element The element to twinkle.
 * @param phase How far into the twinkle to start, from 0 to 1.
 */
export default function useTwinkle(
  element: RefObject<HTMLElement | null>,
  phase: number
): void {
  useEffect(() => {
    const target = element.current
    if (!target || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return
    const animation = target.animate(TWINKLE, {
      duration: PERIOD_MS,
      easing: 'ease-in-out',
      direction: 'alternate',
      iterations: Number.POSITIVE_INFINITY,
      delay: -2 * PERIOD_MS * phase,
    })
    return () => animation.cancel()
  }, [element, phase])
}
