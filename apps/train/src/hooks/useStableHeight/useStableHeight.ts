/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect } from 'react'

const touch = '(pointer: coarse)'

/**
 * Keep the window's height in `--stable-height` on the page, for layouts that fill the screen.
 * On a touch screen it changes only when the width does, as on turning the device, and not as
 * the browser's address bar shows and hides; elsewhere it follows the window.
 */
export default function useStableHeight(): void {
  useEffect(() => {
    const root = document.documentElement
    let width = -1
    const measure = () => {
      const turned = window.innerWidth !== width
      if (!turned && matchMedia(touch).matches) return
      width = window.innerWidth
      root.style.setProperty('--stable-height', `${window.innerHeight}px`)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
}
