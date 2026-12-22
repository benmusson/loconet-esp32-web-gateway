/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageStyle } from '@loconet-web-gateway/api'

import placeable from '../placeable'
import type { TrackGeometry } from '../trackPoint'

const STEP = 8
const RINGS = 24

/**
 * The nearest spot to a point where a new building of a style may stand, looking outwards ring by ring, or the point
 * itself when there is none nearby.
 * @param style The new building's style.
 * @param near The point, in drawing units.
 * @param geometry The track's shape.
 */
export default function freeSpot(
  style: VillageStyle,
  near: { x: number; y: number },
  geometry: TrackGeometry
): { x: number; y: number } {
  for (let ring = 0; ring <= RINGS; ring++) {
    const steps = Math.max(1, ring * 8)
    for (let step = 0; step < steps; step++) {
      const angle = (step / steps) * Math.PI * 2
      const spot = {
        x: Math.round(near.x + Math.cos(angle) * ring * STEP),
        y: Math.round(near.y + Math.sin(angle) * ring * STEP),
      }
      if (placeable({ style, ...spot }, geometry)) return spot
    }
  }
  return { x: Math.round(near.x), y: Math.round(near.y) }
}
