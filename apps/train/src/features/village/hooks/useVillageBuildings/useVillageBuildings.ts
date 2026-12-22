/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone, VillageBuilding } from '@loconet-web-gateway/api'
import { useMemo } from 'react'

import useSettings from '../../../../hooks/useSettings'
import useVillageSettings from '../../../../hooks/useVillageSettings'
import useTrackGeometry from '../../../track/hooks/useTrackGeometry'
import seedVillage from '../../utils/seedVillage'

/** The village's buildings as the map shows them. */
export interface VillageBuildings {
  buildings: VillageBuilding[] | null
  saved: boolean
}

const NO_ZONES: TrainZone[] = []

/**
 * The village's buildings: the saved layout, or while none is saved (or the gateway has no layout to give), the
 * plan's own houses round today's zones on the track. Null until the gateway has answered.
 */
export default function useVillageBuildings(): VillageBuildings {
  const village = useVillageSettings()
  const zones = useSettings().data?.config.zones ?? NO_ZONES
  const saved = village.data?.saved ?? false
  const waiting = village.isPending
  const geometry = useTrackGeometry()
  const seed = useMemo(
    () => (saved || waiting ? null : seedVillage(zones, geometry)),
    [saved, waiting, zones, geometry]
  )
  if (saved && village.data) {
    return { buildings: village.data.config.buildings, saved: true }
  }
  return { buildings: seed, saved: false }
}
