/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapBox } from '../mapBox'

/** Something on the map a finger can carry: its id, where it stands and the room it takes. */
export interface MapItem {
  id: number
  x: number
  y: number
  box: MapBox
}

/**
 * The item a touch means: the nearest whose drawn shape is within reach of it, the one in front when the touch is
 * inside several, or null.
 * @param items The items.
 * @param point Where the finger touched, in drawing units.
 * @param reach How far from a shape a touch still counts, in drawing units.
 */
export default function itemAt(
  items: readonly MapItem[],
  point: { x: number; y: number },
  reach: number
): MapItem | null {
  let best: { item: MapItem; distance: number } | null = null
  for (const item of items) {
    const { box } = item
    const dx = Math.max(0, Math.abs(point.x - box.x) - box.halfWidth)
    const dy = Math.max(0, Math.abs(point.y - box.y) - box.halfHeight)
    const distance = Math.hypot(dx, dy)
    const nearer =
      best === null ||
      distance < best.distance ||
      (distance === best.distance && item.y > best.item.y)
    if (distance <= reach && nearer) best = { item, distance }
  }
  return best?.item ?? null
}
