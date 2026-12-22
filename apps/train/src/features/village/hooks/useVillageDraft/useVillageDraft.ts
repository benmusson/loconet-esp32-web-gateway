/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageConfig } from '@loconet-web-gateway/api'

import useAutosaveDraft, {
  type AutosaveDraft,
} from '../../../../hooks/useAutosaveDraft'
import useTrain from '../../../../hooks/useTrain'
import { saveVillage } from '../../../../store'
import villageErrors, { villageToSave } from '../../utils/villageErrors'
import useVillageBuildings from '../useVillageBuildings'

/** The village layout being edited from the settings, saved as it changes. */
export type VillageDraft = AutosaveDraft<VillageConfig>

/**
 * The village layout to edit a building's lights in, saved a moment after each change that needs no fixing. Until a
 * layout is saved, it starts from the map's own.
 */
export default function useVillageDraft(): VillageDraft {
  const board = useTrain((state) => state.lights?.board ?? null)
  const { buildings } = useVillageBuildings()
  return useAutosaveDraft({
    key: 'village',
    saved: buildings ? { buildings } : null,
    errorsOf: (config) => villageErrors(config, board),
    toSave: villageToSave,
    save: saveVillage,
  })
}
