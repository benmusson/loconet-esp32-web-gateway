import { type RefObject, useEffect } from 'react'

import type { LoopSpec } from '../../utils/loops'

/**
 * Run an endless animation on an element with the Web Animations API, which the compositor
 * plays on its own: unlike a CSS animation it fires no events, so it never wakes the page. It
 * runs only while `active`, and not at all with less motion.
 * @param element The element to animate.
 * @param loop What to animate and how.
 * @param phase How far into the loop to start, from 0 to 1.
 * @param active Whether it should be playing.
 * @param reduced Whether the user asked for less motion.
 */
export default function useLoop(
  element: RefObject<HTMLElement | null>,
  loop: LoopSpec,
  phase: number,
  active: boolean,
  reduced: boolean
): void {
  useEffect(() => {
    if (!element.current || !active || reduced) return
    const animation = element.current.animate(loop.keyframes, {
      duration: loop.duration,
      easing: loop.easing ?? 'ease-out',
      direction: loop.alternate ? 'alternate' : 'normal',
      iterations: Number.POSITIVE_INFINITY,
      delay: -loop.duration * phase,
    })
    return () => animation.cancel()
  }, [element, loop, phase, active, reduced])
}
