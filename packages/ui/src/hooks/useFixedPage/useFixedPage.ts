/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useLayoutEffect } from 'react'

/**
 * Hold the page still while the component is shown, for a screen that fills the window: no
 * scrolling and no rubber band, so only what is meant to move does.
 */
export default function useFixedPage(): void {
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.fixedPage = ''
    window.scrollTo(0, 0)
    return () => {
      delete root.dataset.fixedPage
    }
  }, [])
}
