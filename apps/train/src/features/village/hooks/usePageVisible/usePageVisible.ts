/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect, useState } from 'react'

/**
 * Whether the page is showing, as opposed to in a background tab or behind the lock screen.
 */
export default function usePageVisible(): boolean {
  const [visible, setVisible] = useState(() => !document.hidden)
  useEffect(() => {
    const follow = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', follow)
    return () => document.removeEventListener('visibilitychange', follow)
  }, [])
  return visible
}
