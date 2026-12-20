import type { KeyboardEvent, PointerEvent } from 'react'
import { useEffect, useRef } from 'react'

export const HOLD_LIMIT_MS = 10_000

function isPressKey(event: KeyboardEvent) {
  return event.key === ' ' || event.key === 'Enter'
}

/**
 * Handlers for a button that is on only while held, by finger, mouse or keyboard (Space or
 * Enter). `onChange` is called once when the press starts and once when it ends. The press ends
 * however the finger or pointer leaves, when the page is hidden, and after ten seconds at most.
 * @param onChange Called with true when pressed and false when released.
 */
export default function useMomentaryPress(onChange: (on: boolean) => void) {
  const changed = useRef(onChange)
  changed.current = onChange
  const press = useRef<{
    held: boolean
    limit: ReturnType<typeof setTimeout> | undefined
    set: (on: boolean) => void
  } | null>(null)

  if (press.current === null) {
    const state = {
      held: false,
      limit: undefined as ReturnType<typeof setTimeout> | undefined,
      set: (on: boolean) => {
        if (state.held === on) return
        state.held = on
        clearTimeout(state.limit)
        if (on) state.limit = setTimeout(() => state.set(false), HOLD_LIMIT_MS)
        changed.current(on)
      },
    }
    press.current = state
  }
  const { set } = press.current

  useEffect(() => {
    const release = () => set(false)
    const hidden = () => {
      if (document.visibilityState === 'hidden') release()
    }
    window.addEventListener('blur', release)
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('blur', release)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
      document.removeEventListener('visibilitychange', hidden)
      release()
    }
  }, [set])

  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      event.preventDefault()
      set(true)
    },
    onPointerUp: () => set(false),
    onPointerCancel: () => set(false),
    onPointerLeave: () => set(false),
    onLostPointerCapture: () => set(false),
    onKeyDown: (event: KeyboardEvent) => {
      if (!isPressKey(event)) return
      event.preventDefault()
      if (!event.repeat) set(true)
    },
    onKeyUp: (event: KeyboardEvent) => {
      if (isPressKey(event)) set(false)
    },
    onBlur: () => set(false),
    onContextMenu: (event: { preventDefault: () => void }) =>
      event.preventDefault(),
  }
}
