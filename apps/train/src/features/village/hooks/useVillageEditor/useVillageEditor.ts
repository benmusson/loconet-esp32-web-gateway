/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding, VillageStyle } from '@loconet-web-gateway/api'
import { useRef, useState } from 'react'

import replaceAt from '../../../../utils/replaceAt'
import freeSpot from '../../utils/freeSpot'
import nextBuildingId from '../../utils/nextBuildingId'
import type { TrackGeometry } from '../../utils/trackPoint'
import type { VillageDraft } from '../useVillageDraft'

/** The village being edited on the map, with what changes it. */
export interface VillageEditor {
  buildings: VillageBuilding[] | null
  errors: Record<string, string>
  unsaved: boolean
  canUndo: boolean
  move: (id: number, spot: { x: number; y: number }) => void
  update: (building: VillageBuilding, typing?: boolean) => void
  add: (style: VillageStyle, near: { x: number; y: number }) => number
  remove: (id: number) => void
  undo: () => void
}

const HISTORY = 50

/**
 * The village's buildings to edit on the map, saved as they change like every other setting. Each change can be
 * undone, one at a time, and the undoing saves too; typing in one name counts as one change.
 * @param draft The village layout being edited.
 * @param geometry The track's shape, which new buildings keep clear of.
 */
export default function useVillageEditor(
  draft: VillageDraft,
  geometry: TrackGeometry
): VillageEditor {
  const [history, setHistory] = useState<VillageBuilding[][]>([])
  const typing = useRef<number | null>(null)
  const buildings = draft.value?.buildings ?? null

  const change = (next: VillageBuilding[], typed: number | null = null) => {
    if (!buildings) return
    if (typed === null || typing.current !== typed) {
      setHistory((past) => [...past.slice(-HISTORY + 1), buildings])
    }
    typing.current = typed
    if (draft.value) draft.onChange({ ...draft.value, buildings: next })
  }
  const indexOf = (id: number) =>
    buildings?.findIndex((building) => building.id === id) ?? -1

  return {
    buildings,
    errors: draft.errors,
    unsaved: draft.unsaved,
    canUndo: history.length > 0,
    move: (id, spot) => {
      const index = indexOf(id)
      if (!buildings || index < 0) return
      change(replaceAt(buildings, index, { ...buildings[index], ...spot }))
    },
    update: (building, typed = false) => {
      const index = indexOf(building.id)
      if (!buildings || index < 0) return
      change(replaceAt(buildings, index, building), typed ? building.id : null)
    },
    add: (style, near) => {
      if (!buildings) return 0
      const id = nextBuildingId(buildings)
      const spot = freeSpot(style, near, geometry)
      change([
        ...buildings,
        { id, style, ...spot, name: '', mirror: false, lights: null },
      ])
      return id
    },
    remove: (id) => {
      if (buildings) change(buildings.filter((building) => building.id !== id))
    },
    undo: () => {
      const previous = history.at(-1)
      if (!previous) return
      typing.current = null
      setHistory(history.slice(0, -1))
      if (draft.value) draft.onChange({ ...draft.value, buildings: previous })
    },
  }
}
