/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  type PlannedSprite,
  SPRITE_GROUPS,
  type SpriteKind,
} from '../sceneryPlan'

/** A house drawn on the village map that a lit house can show on. */
export interface DrawnHouse {
  key: string
  label: string
  sprite: PlannedSprite
}

const HOUSE_NAMES: Partial<Record<SpriteKind, string>> = {
  shop: 'shop',
  timbered: 'timbered house',
  terrace: 'terrace',
}

/**
 * Whether a sprite is a house, which can show a lit house's real lights.
 * @param kind The sprite's kind.
 */
export const isHouse = (kind: SpriteKind) => kind in HOUSE_NAMES

function groupBuildings(
  name: string,
  label: string,
  sprites: readonly PlannedSprite[]
): DrawnHouse[] {
  return sprites
    .filter(([kind]) => isHouse(kind))
    .map((sprite, index) => ({
      key: `${name}-${index + 1}`,
      label: `${label} ${index + 1}, ${HOUSE_NAMES[sprite[0]]}`,
      sprite,
    }))
}

/**
 * Every house drawn on the village map, with a key that stays the same while the plan does: the stretch it stands
 * in and its place among that stretch's houses, such as `back-3` for the third house of the back row.
 */
export const DRAWN_HOUSES: readonly DrawnHouse[] = SPRITE_GROUPS.flatMap(
  ({ name, label, sprites }) => groupBuildings(name, label, sprites)
)
