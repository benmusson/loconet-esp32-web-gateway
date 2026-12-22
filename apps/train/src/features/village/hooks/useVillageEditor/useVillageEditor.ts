/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding, VillageStyle } from '@loconet-web-gateway/api'

import replaceAt from '../../../../utils/replaceAt'
import freeSpot from '../../utils/freeSpot'
import nextBuildingId from '../../utils/nextBuildingId'
import type { TrackGeometry } from '../../utils/trackPoint'
import type { LayoutHistory } from '../useLayoutHistory'

/** The village's buildings being edited on the map, with what changes them. */
export interface VillageEditor {
  buildings: VillageBuilding[]
  errors: Record<string, string>
  unsaved: boolean
  update: (building: VillageBuilding, typing?: boolean) => void
  add: (style: VillageStyle, near: { x: number; y: number }) => number
  remove: (id: number) => void
}

const NO_BUILDINGS: VillageBuilding[] = []

/**
 * The village's buildings to edit on the map, each change going into the layout's history; typing in one name counts
 * as one change.
 * @param history The layout being edited.
 * @param geometry The track's shape, which new buildings keep clear of.
 */
export default function useVillageEditor(
  history: LayoutHistory,
  geometry: TrackGeometry
): VillageEditor {
  const buildings = history.value?.buildings ?? NO_BUILDINGS
  const change = (next: VillageBuilding[], typed: number | null = null) => {
    if (history.value) {
      history.change({ ...history.value, buildings: next }, typed)
    }
  }
  const indexOf = (id: number) =>
    buildings.findIndex((building) => building.id === id)

  return {
    buildings,
    errors: history.errors,
    unsaved: history.unsaved,
    update: (building, typed = false) => {
      const index = indexOf(building.id)
      if (index < 0) return
      change(replaceAt(buildings, index, building), typed ? building.id : null)
    },
    add: (style, near) => {
      const id = nextBuildingId(buildings)
      const spot = freeSpot(style, near, geometry)
      change([
        ...buildings,
        { id, style, ...spot, name: '', mirror: false, lights: null },
      ])
      return id
    },
    remove: (id) => change(buildings.filter((building) => building.id !== id)),
  }
}
