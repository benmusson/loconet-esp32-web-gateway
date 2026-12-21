/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect, useRef, useState } from 'react'
import { usePress } from 'react-aria'

import letPressPropagate from '../../utils/letPressPropagate'
import momentaryHold from '../../utils/momentaryHold'

/**
 * Press handling for a button that is on only while held, by finger, mouse or keyboard (Space or
 * Enter), with the timing of `momentaryHold`. The press ends when the finger lifts, when the page
 * scrolls under it, when the page is hidden or loses focus, and after ten seconds at most.
 * @param onChange Called with true when pressed and false when released.
 * @returns Props for the button and whether it is pressed now.
 */
export default function useMomentaryPress(onChange: (on: boolean) => void) {
  const changed = useRef(onChange)
  changed.current = onChange
  const [hold] = useState(() => momentaryHold((on) => changed.current(on)))

  useEffect(() => {
    const hidden = () => {
      if (document.visibilityState === 'hidden') hold.release()
    }
    window.addEventListener('blur', hold.release)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('blur', hold.release)
      document.removeEventListener('visibilitychange', hidden)
      hold.release()
    }
  }, [hold])

  return usePress({
    onPressStart: (event) => {
      letPressPropagate(event)
      hold.press()
    },
    onPressEnd: hold.release,
  })
}
