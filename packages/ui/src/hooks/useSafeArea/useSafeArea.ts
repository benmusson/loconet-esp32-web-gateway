/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect, useState } from 'react'

export interface SafeArea {
  top: number
  right: number
  bottom: number
  left: number
}

const NONE: SafeArea = { top: 0, right: 0, bottom: 0, left: 0 }

function measure(probe: HTMLElement): SafeArea {
  const style = getComputedStyle(probe)
  return {
    top: Number.parseFloat(style.paddingTop) || 0,
    right: Number.parseFloat(style.paddingRight) || 0,
    bottom: Number.parseFloat(style.paddingBottom) || 0,
    left: Number.parseFloat(style.paddingLeft) || 0,
  }
}

/**
 * The screen's safe area insets in pixels, such as the room for the notch and the home
 * indicator, read from the theme's `--ui-safe-*` lengths and kept current as the device turns.
 */
export default function useSafeArea(): SafeArea {
  const [area, setArea] = useState(NONE)
  useEffect(() => {
    const probe = document.createElement('div')
    probe.style.cssText =
      'position:fixed;visibility:hidden;pointer-events:none;' +
      'padding:var(--ui-safe-top) var(--ui-safe-right) var(--ui-safe-bottom) var(--ui-safe-left)'
    document.body.append(probe)
    const update = () =>
      setArea((last) => {
        const next = measure(probe)
        const same = (Object.keys(next) as (keyof SafeArea)[]).every(
          (side) => next[side] === last[side]
        )
        return same ? last : next
      })
    update()
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('resize', update)
      probe.remove()
    }
  }, [])
  return area
}
