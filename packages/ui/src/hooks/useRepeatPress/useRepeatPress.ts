/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type PointerEvent, useEffect, useRef } from 'react'

const HOLD_MS = 450
const REPEAT_MS = 110
const FAST_REPEAT_MS = 45
const FAST_AFTER = 12

/**
 * Handlers for a button that acts once when tapped and again and again, faster and faster, while
 * it is held, like the minus and plus of a stepper. A finger that starts to scroll instead lets go
 * without acting.
 * @param action What one press does.
 */
export default function useRepeatPress(action: () => void) {
  const latest = useRef(action)
  latest.current = action
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const repeated = useRef(false)

  const stop = () => clearTimeout(timer.current)

  useEffect(() => () => clearTimeout(timer.current), [])

  const repeat = (count: number) => {
    timer.current = setTimeout(
      () => {
        repeated.current = true
        latest.current()
        repeat(count + 1)
      },
      count === 0 ? HOLD_MS : count > FAST_AFTER ? FAST_REPEAT_MS : REPEAT_MS
    )
  }

  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (!event.isPrimary || event.button !== 0) return
      stop()
      repeated.current = false
      repeat(0)
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onClick: () => {
      if (!repeated.current) latest.current()
      repeated.current = false
    },
  }
}
