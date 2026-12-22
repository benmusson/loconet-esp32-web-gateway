/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageConfig } from '@loconet-web-gateway/api'

import useUndoHistory from '../useUndoHistory'
import type { VillageDraft } from '../useVillageDraft'

/** The village layout being edited, with one history of its changes across track, buildings and scenery. */
export interface LayoutHistory {
  value: VillageConfig | null
  errors: Record<string, string>
  unsaved: boolean
  canUndo: boolean
  canRedo: boolean
  change: (next: VillageConfig, group?: number | null) => void
  undo: () => void
  redo: () => void
}

/**
 * The village layout to edit, every change to it remembered so it can be undone and redone, and saved as it changes
 * like every other setting; undoing and redoing save too.
 * @param draft The layout as it saves.
 */
export default function useLayoutHistory(draft: VillageDraft): LayoutHistory {
  const history = useUndoHistory<VillageConfig>()
  const value = draft.value
  return {
    value,
    errors: draft.errors,
    unsaved: draft.unsaved,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    change: (next, group) => {
      if (!value || next === value) return
      history.remember(value, group)
      draft.onChange(next)
    },
    undo: () => {
      const previous = value && history.undo(value)
      if (previous) draft.onChange(previous)
    },
    redo: () => {
      const next = value && history.redo(value)
      if (next) draft.onChange(next)
    },
  }
}
