/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageBuilding, VillageStyle } from '@loconet-web-gateway/api'
import { useMutation } from '@tanstack/react-query'
import { useRef, useState } from 'react'

import useTrain from '../../../../hooks/useTrain'
import { saveVillage } from '../../../../store'
import replaceAt from '../../../../utils/replaceAt'
import freeSpot from '../../utils/freeSpot'
import nextBuildingId from '../../utils/nextBuildingId'
import { VILLAGE_TRACK } from '../../utils/trackPoint'
import villageErrors, { villageToSave } from '../../utils/villageErrors'
import useVillageBuildings from '../useVillageBuildings'

/** The village being arranged, with what changes it and saves it. */
export interface VillageEditor {
  buildings: VillageBuilding[] | null
  saved: boolean
  dirty: boolean
  canUndo: boolean
  errors: Record<string, string>
  saving: boolean
  saveError: Error | null
  move: (id: number, spot: { x: number; y: number }) => void
  update: (building: VillageBuilding, typing?: boolean) => void
  add: (style: VillageStyle, near: { x: number; y: number }) => number
  remove: (id: number) => void
  undo: () => void
  save: () => Promise<boolean>
}

const HISTORY = 50

/**
 * The village to arrange: a copy of the saved layout, or the map's own while none is saved, changed here until it is
 * saved. Each change can be undone, one at a time; typing in one name counts as one change.
 */
export default function useVillageEditor(): VillageEditor {
  const village = useVillageBuildings()
  const board = useTrain((state) => state.lights?.board ?? null)
  const [draft, setDraft] = useState<VillageBuilding[] | null>(null)
  const [history, setHistory] = useState<VillageBuilding[][]>([])
  const [base, setBase] = useState<VillageBuilding[] | null>(null)
  const typing = useRef<number | null>(null)
  const save = useMutation({ mutationFn: saveVillage })
  if (draft === null && village.buildings !== null) {
    setDraft(village.buildings)
    setBase(village.buildings)
  }

  const change = (next: VillageBuilding[], typed: number | null = null) => {
    if (!draft) return
    if (typed === null || typing.current !== typed) {
      setHistory((past) => [...past.slice(-HISTORY + 1), draft])
    }
    typing.current = typed
    setDraft(next)
  }
  const indexOf = (id: number) =>
    draft?.findIndex((building) => building.id === id) ?? -1

  return {
    buildings: draft,
    saved: village.saved,
    dirty: draft !== null && draft !== base,
    canUndo: history.length > 0,
    errors: draft ? villageErrors({ buildings: draft }, board) : {},
    saving: save.isPending,
    saveError: save.error,
    move: (id, spot) => {
      const index = indexOf(id)
      if (!draft || index < 0) return
      change(replaceAt(draft, index, { ...draft[index], ...spot }))
    },
    update: (building, typed = false) => {
      const index = indexOf(building.id)
      if (!draft || index < 0) return
      change(replaceAt(draft, index, building), typed ? building.id : null)
    },
    add: (style, near) => {
      if (!draft) return 0
      const id = nextBuildingId(draft)
      const spot = freeSpot(style, near, VILLAGE_TRACK)
      change([
        ...draft,
        { id, style, ...spot, name: '', mirror: false, lights: null },
      ])
      return id
    },
    remove: (id) => {
      if (draft) change(draft.filter((building) => building.id !== id))
    },
    undo: () => {
      const previous = history.at(-1)
      if (!previous) return
      typing.current = null
      setHistory(history.slice(0, -1))
      setDraft(previous)
    },
    save: async () => {
      if (!draft) return false
      const done = await save
        .mutateAsync(villageToSave({ buildings: draft }))
        .then(
          () => true,
          () => false
        )
      if (done) setBase(draft)
      return done
    },
  }
}
