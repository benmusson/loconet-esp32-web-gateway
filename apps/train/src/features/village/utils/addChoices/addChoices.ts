/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  TrackPieceKind,
  VillageSceneryKind,
  VillageStyle,
} from '@loconet-web-gateway/api'

import { SCENERY_ORDER, SCENERY_SHORT_LABELS } from '../sceneryKinds'
import { STYLE_ORDER, VILLAGE_STYLES } from '../villageStyles'

/** Something to add to the layout: a piece of track, a building of a style, or a piece of scenery. */
export type AddItem =
  | { kind: 'piece'; piece: TrackPieceKind }
  | { kind: 'building'; style: VillageStyle }
  | { kind: 'scenery'; scenery: VillageSceneryKind }

/** The sections the things to add come in. */
export type AddSection = AddItem['kind']

/** One thing to add, with its name. */
export interface AddChoice {
  item: AddItem
  label: string
}

const PIECES: AddChoice[] = [
  { item: { kind: 'piece', piece: 'straight' }, label: 'Straight' },
  { item: { kind: 'piece', piece: 'curve' }, label: 'Curve' },
  { item: { kind: 'piece', piece: 'flex' }, label: 'Flex' },
]

/** The sections in the order they show, with their names. */
export const ADD_SECTIONS: { value: AddSection; label: string }[] = [
  { value: 'piece', label: 'Track' },
  { value: 'building', label: 'Buildings' },
  { value: 'scenery', label: 'Scenery' },
]

/**
 * The things one section offers to add.
 * @param section Which section.
 */
export default function addChoices(section: AddSection): AddChoice[] {
  if (section === 'piece') return PIECES
  if (section === 'building') {
    return STYLE_ORDER.map((style) => ({
      item: { kind: 'building', style },
      label: VILLAGE_STYLES[style].label,
    }))
  }
  return SCENERY_ORDER.map((scenery) => ({
    item: { kind: 'scenery', scenery },
    label: SCENERY_SHORT_LABELS[scenery],
  }))
}

/**
 * A key for one thing to add.
 * @param item The thing.
 */
export function addKey(item: AddItem): string {
  if (item.kind === 'piece') return `piece-${item.piece}`
  if (item.kind === 'building') return `building-${item.style}`
  return `scenery-${item.scenery}`
}
