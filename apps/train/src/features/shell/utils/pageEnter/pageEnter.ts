/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { PageMotion } from '@loconet-web-gateway/ui'

/** What a route declares about its page: how it enters, `sheet` rising from the bottom or `push` from the right. */
export interface PageHandle {
  enter: PageMotion
}

/**
 * How the page a route match shows enters, as its route declares in `handle`; pages that declare nothing push.
 * @param matches The route matches, outermost first.
 * @param depth Which match, counted from the outermost.
 */
export default function pageEnter(
  matches: readonly { handle: unknown }[],
  depth: number
): PageMotion {
  const handle = matches[depth]?.handle as PageHandle | undefined
  return handle?.enter ?? 'push'
}
