/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect, useState } from 'react'

const SETTLE_MS = 400
const EVENTS = ['scroll', 'touchstart', 'touchmove', 'wheel'] as const

/**
 * Whether the page is being scrolled, from the moment a finger touches it or a wheel turns until
 * it has been still for a moment.
 */
export default function useScrolling(): boolean {
  const [scrolling, setScrolling] = useState(false)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const onScroll = () => {
      setScrolling(true)
      clearTimeout(timer)
      timer = setTimeout(() => setScrolling(false), SETTLE_MS)
    }
    for (const event of EVENTS) {
      window.addEventListener(event, onScroll, { passive: true, capture: true })
    }
    return () => {
      clearTimeout(timer)
      for (const event of EVENTS) {
        window.removeEventListener(event, onScroll, { capture: true })
      }
    }
  }, [])
  return scrolling
}
