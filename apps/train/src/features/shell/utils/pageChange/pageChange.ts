/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { PageChange } from '@loconet-web-gateway/ui'

function depth(pathname: string): number {
  return pathname.split('/').filter(Boolean).length
}

/**
 * How the app moves from one path to another: back when the new path is shallower, such as from
 * a place's page to the settings or from the settings to home.
 * @param from The path shown now.
 * @param to The path to show.
 * @param reduced Whether to cut motion down.
 * @param instant Whether the system has already animated the move, as with Safari's swipe back.
 */
export default function pageChange(
  from: string,
  to: string,
  reduced: boolean,
  instant = false
): PageChange {
  return { back: depth(to) < depth(from), reduced, instant }
}
