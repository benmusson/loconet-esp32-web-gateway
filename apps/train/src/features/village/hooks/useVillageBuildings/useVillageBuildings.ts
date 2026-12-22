/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone, VillageBuilding } from '@loconet-web-gateway/api'
import { useMemo } from 'react'

import useSettings from '../../../../hooks/useSettings'
import useVillageSettings from '../../../../hooks/useVillageSettings'
import seedVillage from '../../utils/seedVillage'
import { VILLAGE_TRACK } from '../../utils/trackPoint'

/** The village's buildings as the map shows them. */
export interface VillageBuildings {
  buildings: VillageBuilding[] | null
  saved: boolean
}

const NO_ZONES: TrainZone[] = []

/**
 * The village's buildings: the saved layout, or while none is saved (or the gateway has no layout to give), the
 * plan's own houses round today's zones. Null until the gateway has answered.
 */
export default function useVillageBuildings(): VillageBuildings {
  const village = useVillageSettings()
  const zones = useSettings().data?.config.zones ?? NO_ZONES
  const saved = village.data?.saved ?? false
  const waiting = village.isPending
  const seed = useMemo(
    () => (saved || waiting ? null : seedVillage(zones, VILLAGE_TRACK)),
    [saved, waiting, zones]
  )
  if (saved && village.data) {
    return { buildings: village.data.config.buildings, saved: true }
  }
  return { buildings: seed, saved: false }
}
