/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone, VillageScenery } from '@loconet-web-gateway/api'
import { useMemo } from 'react'

import useSettings from '../../../../hooks/useSettings'
import useVillageSettings from '../../../../hooks/useVillageSettings'
import useTrackGeometry from '../../../track/hooks/useTrackGeometry'
import buildingBox from '../../utils/buildingBox'
import placeZones from '../../utils/placeZones'
import seedScenery from '../../utils/seedScenery'
import useVillageBuildings from '../useVillageBuildings'

const NO_ZONES: TrainZone[] = []

/**
 * The village's scenery: what was saved with the layout, or until scenery is saved, the plan's own trees, lamps and
 * the rest round today's track, zones and buildings, as the map has always drawn them. Null until the gateway has
 * answered.
 */
export default function useVillageScenery(): VillageScenery[] | null {
  const village = useVillageSettings().data
  const { buildings } = useVillageBuildings()
  const zones = useSettings().data?.config.zones ?? NO_ZONES
  const geometry = useTrackGeometry()
  const saved = village?.config.scenery_saved ? village.config.scenery : null
  const seed = useMemo(() => {
    if (saved || !buildings) return null
    const { taken } = placeZones(zones, geometry, 1, buildings.map(buildingBox))
    return seedScenery(geometry, taken)
  }, [saved, buildings, zones, geometry])
  return saved ?? seed
}
