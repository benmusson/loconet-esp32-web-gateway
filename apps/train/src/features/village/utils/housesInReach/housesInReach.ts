/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapBox } from '../mapBox'

/** A building's box on the screen, in pixels. */
export interface ScreenHouse {
  building: number
  box: MapBox
}

/** A building within reach of a touch, and how far the touch was from its drawn shape. */
export interface HouseInReach extends ScreenHouse {
  distance: number
}

function distanceTo(box: MapBox, point: { x: number; y: number }): number {
  const dx = Math.max(0, Math.abs(point.x - box.x) - box.halfWidth)
  const dy = Math.max(0, Math.abs(point.y - box.y) - box.halfHeight)
  return Math.hypot(dx, dy)
}

/**
 * The buildings a touch could mean: each whose drawn shape is within a reach of it, nearest first.
 * @param point Where the finger touched, in pixels.
 * @param houses The buildings with lights, on the screen.
 * @param reach How far from a shape a touch still counts, in pixels.
 */
export default function housesInReach(
  point: { x: number; y: number },
  houses: readonly ScreenHouse[],
  reach: number
): HouseInReach[] {
  return houses
    .map((house) => ({ ...house, distance: distanceTo(house.box, point) }))
    .filter(({ distance }) => distance <= reach)
    .sort((a, b) => a.distance - b.distance)
}
