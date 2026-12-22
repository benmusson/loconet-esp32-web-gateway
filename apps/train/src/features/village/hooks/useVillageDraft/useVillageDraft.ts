/* SPDX-License-Identifier: GPL-3.0-or-later */
import { DEFAULT_TRACK, type VillageConfig } from '@loconet-web-gateway/api'
import { useMemo } from 'react'

import useAutoSave, { type AutoSave } from '../../../../hooks/useAutoSave'
import useTrain from '../../../../hooks/useTrain'
import useVillageSettings from '../../../../hooks/useVillageSettings'
import { saveVillage } from '../../../../store'
import villageErrors, { villageToSave } from '../../utils/villageErrors'
import useVillageBuildings from '../useVillageBuildings'
import useVillageScenery from '../useVillageScenery'

/** The village layout and its track being edited from the settings, saved as they change. */
export type VillageDraft = AutoSave<VillageConfig>

/**
 * The village layout to edit its buildings and track in, saved a moment after each change that needs no fixing. Until
 * a layout is saved, it starts from the map's own buildings and scenery on the default loop.
 */
export default function useVillageDraft(): VillageDraft {
  const board = useTrain((state) => state.lights?.board ?? null)
  const { buildings } = useVillageBuildings()
  const track = useVillageSettings().data?.config.track ?? DEFAULT_TRACK
  const scenery = useVillageScenery()
  const saved = useMemo(
    () =>
      buildings && scenery
        ? { buildings, track, scenery, scenery_saved: true }
        : null,
    [buildings, track, scenery]
  )
  return useAutoSave({
    key: 'village',
    saved,
    errorsOf: (config) => villageErrors(config, board),
    toSave: villageToSave,
    save: saveVillage,
  })
}
