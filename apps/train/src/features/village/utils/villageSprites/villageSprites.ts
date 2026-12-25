/* SPDX-License-Identifier: GPL-3.0-or-later */
import clearOfTrack from '../clearOfTrack'
import { type MapBox, overlaps } from '../mapBox'
import { SPRITE_SIZE, SPRITES, type SpriteKind } from '../sceneryPlan'
import type { TrackGeometry } from '../trackPoint'

export interface PlacedSprite {
  key: string
  kind: SpriteKind
  x: number
  y: number
  scale: number
  tint: number
  mirror: boolean
  box: MapBox
}

const RAIL_CLEAR = 8

const placed = new WeakMap<TrackGeometry, PlacedSprite[]>()

function placeAll(geometry: TrackGeometry): PlacedSprite[] {
  return SPRITES.flatMap((sprite) => {
    const [kind, planX, planY, scale, tint] = sprite
    const halfWidth = (SPRITE_SIZE[kind].width * scale) / 2
    const halfHeight = (SPRITE_SIZE[kind].height * scale) / 2
    const middle = { x: planX, y: planY - halfHeight }
    const box: MapBox = { ...middle, halfWidth, halfHeight }
    if (!clearOfTrack(box, geometry, RAIL_CLEAR)) return []
    const key = `${kind}-${planX}-${planY}`
    const base = middle.y + halfHeight
    return [
      { key, kind, x: middle.x, y: base, scale, tint, mirror: false, box },
    ]
  })
}

/**
 * The plan's houses, trees, lamps and carriages where they stand in the drawing, upright, leaving out any that would
 * sit on the rails or in the way of what already takes room, such as a zone's own building, nameplate or platform.
 * @param geometry The track's shape.
 * @param taken The boxes already taken.
 */
export default function villageSprites(
  geometry: TrackGeometry,
  taken: readonly MapBox[]
): PlacedSprite[] {
  let all = placed.get(geometry)
  if (!all) {
    all = placeAll(geometry)
    placed.set(geometry, all)
  }
  return all.filter(({ box }) => !taken.some((other) => overlaps(box, other)))
}
