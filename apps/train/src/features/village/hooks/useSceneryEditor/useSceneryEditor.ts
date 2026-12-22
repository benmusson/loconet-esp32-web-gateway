/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  VILLAGE_SCENERY_LIMIT,
  type VillageScenery,
  type VillageSceneryKind,
} from '@loconet-web-gateway/api'

import replaceAt from '../../../../utils/replaceAt'
import useUndoHistory from '../useUndoHistory'
import type { VillageDraft } from '../useVillageDraft'

/** The scenery being edited on the map, with what changes it. */
export interface SceneryEditor {
  scenery: VillageScenery[]
  full: boolean
  canUndo: boolean
  move: (index: number, spot: { x: number; y: number }) => void
  update: (index: number, piece: VillageScenery) => void
  add: (kind: VillageSceneryKind, spot: { x: number; y: number }) => number
  copy: (index: number) => number
  remove: (index: number) => void
  undo: () => void
}

const NO_SCENERY: VillageScenery[] = []
const COPY_STEP = 14

/**
 * The village's scenery to edit on the map, saved with the layout as it changes. New and copied pieces go at the end
 * of the list while there is room. Each change in this visit can be undone, one at a time, and the undoing saves too.
 * @param draft The village layout being edited.
 */
export default function useSceneryEditor(draft: VillageDraft): SceneryEditor {
  const history = useUndoHistory<VillageScenery[]>()
  const scenery = draft.value?.scenery ?? NO_SCENERY
  const full = scenery.length >= VILLAGE_SCENERY_LIMIT
  const write = (next: VillageScenery[]) => {
    if (draft.value) {
      draft.onChange({ ...draft.value, scenery: next, scenery_saved: true })
    }
  }
  const save = (next: VillageScenery[]) => {
    history.remember(scenery)
    write(next)
  }
  const append = (piece: VillageScenery) => {
    if (full) return -1
    save([...scenery, piece])
    return scenery.length
  }
  return {
    scenery,
    full,
    canUndo: history.canUndo,
    move: (index, spot) =>
      save(replaceAt(scenery, index, { ...scenery[index], ...spot })),
    update: (index, piece) => save(replaceAt(scenery, index, piece)),
    add: (kind, spot) =>
      append({
        kind,
        x: Math.round(spot.x),
        y: Math.round(spot.y),
        size: 100,
        tint: scenery.length % 12,
        mirror: false,
      }),
    copy: (index) => {
      const piece = scenery[index]
      return append({ ...piece, x: piece.x + COPY_STEP, y: piece.y + 2 })
    },
    remove: (index) => save(scenery.filter((_, at) => at !== index)),
    undo: () => {
      const previous = history.undo()
      if (previous) write(previous)
    },
  }
}
