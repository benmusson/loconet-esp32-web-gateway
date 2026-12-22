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

/** What each kind of scenery is called where room is short, as under its picture in the tray. */
export const SCENERY_SHORT_LABELS: Record<VillageSceneryKind, string> = {
  ...SCENERY_LABELS,
  christmasTree: 'Christmas',
}

/** The kinds of scenery in the order the tray shows them. */
export const SCENERY_ORDER: readonly VillageSceneryKind[] =
  VillageSceneryKind.anyOf.map((literal) => literal.const)
