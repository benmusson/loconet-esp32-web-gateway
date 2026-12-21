/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useLayoutEffect, useRef } from 'react'

/**
 * Remember the window's scroll position per view and restore it before the browser paints a view
 * again; a view shown for the first time starts at the top.
 * @param view The name of the view on screen.
 */
export default function useScrollRestoration(view: string): void {
  const positions = useRef(new Map<string, number>())
  const current = useRef(view)

  useLayoutEffect(() => {
    if (current.current === view) return
    positions.current.set(current.current, window.scrollY)
    current.current = view
    window.scrollTo(0, positions.current.get(view) ?? 0)
  }, [view])
}
