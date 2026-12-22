/* SPDX-License-Identifier: GPL-3.0-or-later */
import clearOfTrack from '../clearOfTrack'
import { DRAWN_HOUSES } from '../drawnHouses'
import { type MapBox, overlaps } from '../mapBox'
import {
  type PlannedSprite,
  SPRITE_SIZE,
  SPRITES,
  type SpriteKind,
} from '../sceneryPlan'
import type { TrackGeometry } from '../trackPoint'

export interface PlacedSprite {
  key: string
  kind: SpriteKind
  x: number
  y: number
  scale: number
  tint: number
  box: MapBox
  building: string | null
}

const RAIL_CLEAR = 8

const placed = new WeakMap<TrackGeometry, PlacedSprite[]>()

const buildingKeys = new Map<PlannedSprite, string>(
  DRAWN_HOUSES.map(({ key, sprite }) => [sprite, key])
)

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
    const building = buildingKeys.get(sprite) ?? null
    return [{ key, kind, x: middle.x, y: base, scale, tint, box, building }]
  })
}

/**
 * The village's houses, trees, lamps and carriages where they stand in the drawing, upright
 * leaving out any that would sit on the rails or in the way of a
 * zone's own building, nameplate or platform.
 * @param geometry The track's shape.
 * @param taken The boxes the zones' own scenery takes up.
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
