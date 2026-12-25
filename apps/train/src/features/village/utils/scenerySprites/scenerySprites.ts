/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageScenery } from '@loconet-web-gateway/api'

import { type MapBox, overlaps } from '../mapBox'
import sceneryBox, { sceneryScale } from '../sceneryBox'
import type { PlacedSprite } from '../villageSprites'

/**
 * The village's scenery as the map draws it, each piece upright on its foot, leaving out any that something placed
 * after it stands on, such as a zone's own building.
 * @param scenery The scenery.
 * @param taken What takes room before the scenery.
 */
export default function scenerySprites(
  scenery: readonly VillageScenery[],
  taken: readonly MapBox[]
): PlacedSprite[] {
  return scenery.flatMap((piece, index) => {
    const box = sceneryBox(piece)
    if (taken.some((other) => overlaps(box, other))) return []
    return [
      {
        key: `${piece.kind}-${index}`,
        kind: piece.kind,
        x: piece.x,
        y: piece.y,
        scale: sceneryScale(piece.size),
        tint: piece.tint,
        mirror: piece.mirror,
        box,
      },
    ]
  })
}
