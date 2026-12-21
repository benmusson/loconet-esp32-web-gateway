/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { KeyboardEvent, PointerEvent } from 'react'
import { useRef } from 'react'

/**
 * Handlers for a button that is on only while held, by finger, mouse or keyboard (Space or
 * Enter). `onChange` is called once when the press starts and once when it ends.
 * @param onChange Called with true when pressed and false when released.
 */
export default function useMomentaryPress(onChange: (on: boolean) => void) {
  const held = useRef(false)
  const set = (on: boolean) => {
    if (held.current === on) return
    held.current = on
    onChange(on)
  }
  const isPressKey = (event: KeyboardEvent) =>
    event.key === ' ' || event.key === 'Enter'

  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId)
      set(true)
    },
    onPointerUp: () => set(false),
    onPointerCancel: () => set(false),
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
