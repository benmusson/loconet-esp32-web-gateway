/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'
import { useMemo } from 'react'

import useSettings from '../../../../hooks/useSettings'
import { DRAWN_HOUSES, type DrawnHouse } from '../../utils/drawnHouses'
import { VILLAGE_TRACK } from '../../utils/trackPoint'
import useVillageLayout from '../useVillageLayout'

const NO_ZONES: TrainZone[] = []

/**
 * The houses the village map draws around the train's places: every planned house but those a place's own
 * building, nameplate or platform covers.
 */
export default function useDrawnHouses(): DrawnHouse[] {
  const zones = useSettings().data?.config.zones ?? NO_ZONES
  const { sprites } = useVillageLayout(zones, VILLAGE_TRACK, 1)
  return useMemo(() => {
    const drawn = new Set(sprites.map(({ building }) => building))
    return DRAWN_HOUSES.filter(({ key }) => drawn.has(key))
  }, [sprites])
}
