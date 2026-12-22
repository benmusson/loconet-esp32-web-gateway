/* SPDX-License-Identifier: GPL-3.0-or-later */

const EDGE_PX = 24
const AFTER_MS = 700

/** Whether a touch is at a screen edge now, and when the last one there ended. */
export interface EdgeTouches {
  touching: boolean
  endedAt: number
}

/**
 * Follow touches that start at the left or right edge of the screen, where Safari's swipe back and forward begin.
 * @param target What to listen on.
 * @returns What is known about the latest edge touch, kept current.
 */
export function watchEdgeTouches(target: Window = window): EdgeTouches {
  const state: EdgeTouches = { touching: false, endedAt: -Infinity }
  const options = { passive: true, capture: true }
  target.addEventListener(
    'touchstart',
    (event) => {
      const x = event.touches[0]?.clientX ?? target.innerWidth / 2
      state.touching = x <= EDGE_PX || x >= target.innerWidth - EDGE_PX
    },
    options
  )
  const end = () => {
    if (state.touching) state.endedAt = performance.now()
    state.touching = false
  }
  target.addEventListener('touchend', end, options)
  target.addEventListener('touchcancel', end, options)
  return state
}

/**
 * Whether a history move comes from the system's own swipe, which has already animated the page: an edge touch is
 * still down or ended a moment ago.
 * @param touches What is known about edge touches.
 * @param now The time now, as `performance.now()` gives it.
 */
export function isNativeBackSwipe(
  touches: EdgeTouches,
  now = performance.now()
): boolean {
  return touches.touching || now - touches.endedAt < AFTER_MS
}
