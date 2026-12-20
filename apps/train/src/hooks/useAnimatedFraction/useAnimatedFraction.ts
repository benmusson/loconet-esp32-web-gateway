import { useEffect, useRef, useState } from 'react'

import forwardFraction from '../../utils/forwardFraction'
import useReducedMotion from '../useReducedMotion'

const DURATION_MS = 1_500

function ease(progress: number): number {
  return progress < 0.5
    ? 2 * progress * progress
    : 1 - (-2 * progress + 2) ** 2 / 2
}

/**
 * A position on the loop that glides forward to the target when it changes, or jumps there when
 * the user asks for less motion.
 * @param target Where the train should be, as a fraction of the loop, or null when unknown.
 */
export default function useAnimatedFraction(
  target: number | null
): number | null {
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(target)
  const current = useRef(target)

  useEffect(() => {
    const from = current.current
    if (target === null || from === null || reduced) {
      current.current = target
      setShown(target)
      return
    }
    let frame = 0
    const started = performance.now()
    const step = (now: number) => {
      const progress = Math.min(1, (now - started) / DURATION_MS)
      const position = forwardFraction(from, target, ease(progress))
      current.current = position
      setShown(position)
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, reduced])

  return shown
}
