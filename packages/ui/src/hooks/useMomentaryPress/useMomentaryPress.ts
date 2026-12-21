/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { KeyboardEvent, PointerEvent } from 'react'
import { useEffect, useRef } from 'react'

const HOLD_LIMIT_MS = 10_000
const MIN_PRESS_MS = 800

function isPressKey(event: KeyboardEvent) {
  return event.key === ' ' || event.key === 'Enter'
}

/**
 * Handlers for a button that is on only while held, by finger, mouse or keyboard (Space or
 * Enter). `onChange` is called once when the press starts and once when it ends. A quick tap
 * still lasts 800 ms, so a sound plays out. The press ends however the finger or pointer leaves,
 * when the page is hidden, and after ten seconds at most.
 * @param onChange Called with true when pressed and false when released.
 */
export default function useMomentaryPress(onChange: (on: boolean) => void) {
  const changed = useRef(onChange)
  changed.current = onChange
  const press = useRef<{ set: (on: boolean) => void } | null>(null)

  if (press.current === null) {
    const state = {
      held: false,
      pressedAt: 0,
      limit: undefined as ReturnType<typeof setTimeout> | undefined,
      letGo: undefined as ReturnType<typeof setTimeout> | undefined,
      change: (on: boolean) => {
        if (state.held === on) return
        state.held = on
        clearTimeout(state.limit)
        if (on) {
          state.pressedAt = Date.now()
          state.limit = setTimeout(() => state.change(false), HOLD_LIMIT_MS)
        }
        changed.current(on)
      },
      set: (on: boolean) => {
        clearTimeout(state.letGo)
        const tooSoon = MIN_PRESS_MS - (Date.now() - state.pressedAt)
        if (!on && state.held && tooSoon > 0) {
          state.letGo = setTimeout(() => state.change(false), tooSoon)
          return
        }
        state.change(on)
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
