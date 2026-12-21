/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useSyncExternalStore } from 'react'

function follow(changed: () => void) {
  window.addEventListener('hashchange', changed)
  return () => window.removeEventListener('hashchange', changed)
}

/**
 * The page's hash, kept current as it changes.
 */
export default function useHash(): string {
  return useSyncExternalStore(
    follow,
    () => location.hash,
    () => ''
  )
}
