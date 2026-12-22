/* SPDX-License-Identifier: GPL-3.0-or-later */
import { VillageSceneryKind } from '@loconet-web-gateway/api'

/** What each kind of scenery is called. */
export const SCENERY_LABELS: Record<VillageSceneryKind, string> = {
  tree: 'Tree',
  lamp: 'Lamp',
  carriage: 'Carriage',
  christmasTree: 'Christmas tree',
  carolers: 'Carolers',
}

/** The kinds of scenery in the order the tray shows them. */
export const SCENERY_ORDER: readonly VillageSceneryKind[] =
  VillageSceneryKind.anyOf.map((literal) => literal.const)
