/* SPDX-License-Identifier: GPL-3.0-or-later */
import { hashFor } from '@loconet-web-gateway/ui'
import { useEffect } from 'react'

/**
 * Jump to a page with Alt and its number in the navigation, from 1 to 9.
 * @param pages The page ids in navigation order.
 */
export default function usePageShortcuts(pages: readonly string[]): void {
  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      const match = /^Digit([1-9])$/.exec(event.code)
      if (!event.altKey || event.ctrlKey || event.metaKey || !match) return
      const page = pages[Number(match[1]) - 1]
      if (!page) return
      event.preventDefault()
      location.hash = hashFor(page)
    }
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [pages])
}
