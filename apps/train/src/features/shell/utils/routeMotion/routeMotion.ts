/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ViewMotion } from '@loconet-web-gateway/ui'

/**
 * How one view of the app replaces another: pages open from home slide up over it and slide back
 * down when closed, and a page's details push in from the side and pop back.
 * @param from The path shown now, from `routePath`.
 * @param to The path to show.
 */
export default function routeMotion(
  from: readonly string[],
  to: readonly string[]
): ViewMotion | null {
  if (from[0] === to[0]) {
    if (to.length > from.length) return 'push'
    if (to.length < from.length) return 'pop'
    return null
  }
  if (from[0] === 'home') return 'present'
  if (to[0] === 'home') return 'dismiss'
  return null
}
