/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect } from 'react'

/**
 * Call `onPress` when Ctrl or Cmd and the key are pressed anywhere on the page.
 * @param key The key, such as `k`.
 * @param onPress Called when the shortcut is pressed.
 */
export default function useShortcut(key: string, onPress: () => void): void {
  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === key) {
        event.preventDefault()
        onPress()
      }
    }
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [key, onPress])
}
