/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  DEFAULT_TRACK,
  type VillageBuilding,
  type VillageScenery,
  type VillageTrack,
} from '@loconet-web-gateway/api'
import { useTrainZones } from '@loconet-web-gateway/common'
import { useMemo } from 'react'

import useVillageSettings from '../../../../hooks/useVillageSettings'
import useTrackGeometry from '../../../track/hooks/useTrackGeometry'
import buildingBox from '../../utils/buildingBox'
import placeZones from '../../utils/placeZones'
import seedScenery from '../../utils/seedScenery'
import seedVillage from '../../utils/seedVillage'

/** The village as the map shows it, and whether its buildings were saved. */
export interface Village {
  buildings: VillageBuilding[] | null
  scenery: VillageScenery[] | null
  track: VillageTrack
  saved: boolean
}

/**
 * The village: the saved layout, or while none is saved (or the gateway has no layout to give), the plan's own houses
 * round today's zones on the track; and the saved scenery, or until scenery is saved, the plan's own trees, lamps and
 * the rest round the track, zones and buildings. Buildings and scenery are null until the gateway has answered; the
 * track is the default loop until then.
 */
export default function useVillage(): Village {
  const village = useVillageSettings()
  const zones = useTrainZones()
  const geometry = useTrackGeometry()
  const config = village.data?.config
  const saved = village.data?.saved ?? false
  const seededBuildings = useMemo(
    () => (saved || village.isPending ? null : seedVillage(zones, geometry)),
    [saved, village.isPending, zones, geometry]
  )
  const buildings = saved && config ? config.buildings : seededBuildings
  const savedScenery = config?.scenery_saved ? config.scenery : null
  const seededScenery = useMemo(() => {
    if (savedScenery || !buildings) return null
    const { taken } = placeZones(zones, geometry, 1, buildings.map(buildingBox))
    return seedScenery(geometry, taken)
  }, [savedScenery, buildings, zones, geometry])
  return {
    buildings,
    scenery: savedScenery ?? seededScenery,
    track: config?.track ?? DEFAULT_TRACK,
    saved,
  }
}
