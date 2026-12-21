/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useLayoutEffect, useRef } from 'react'

import entranceKeyframes, {
  type ViewMotion,
} from '../../utils/entranceKeyframes'
import { REDUCED_MOTION_QUERY } from '../../utils/mediaQueries'

const DURATION_MS = 350
const EASING = 'cubic-bezier(0.2, 0.8, 0.2, 1)'

/**
 * Animates a view in each time it changes: it slides in from the side when pushed, back from the
 * other side when popped and up from below when presented, and fades in when dismissed back to or
 * when the user asks for less motion. The first view shows without motion.
 * @param view The name of the view on screen.
 * @param motion How the latest view arrived, or null for none.
 * @returns A ref for the element that holds the view.
 */
export default function useEntrance<T extends HTMLElement>(
  view: string,
  motion: ViewMotion | null
) {
  const element = useRef<T>(null)
  const shown = useRef(view)

  useLayoutEffect(() => {
    if (shown.current === view) return
    shown.current = view
    if (!motion || !element.current?.animate) return
    const reduced = matchMedia(REDUCED_MOTION_QUERY).matches
    element.current.animate(entranceKeyframes(motion, reduced), {
      duration: DURATION_MS,
      easing: EASING,
    })
  }, [view, motion])

  return element
}
