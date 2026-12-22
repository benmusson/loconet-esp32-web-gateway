/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  DEFAULT_TRACK,
  type TrainZone,
  type TrainZoneStats,
  type VillageTrack,
} from '@loconet-web-gateway/api'
import { useMemo } from 'react'

import useSettings from '../../../../hooks/useSettings'
import useTrain from '../../../../hooks/useTrain'
import useVillageSettings from '../../../../hooks/useVillageSettings'
import type { TrackGeometry } from '../../../village/utils/trackPoint'
import refinedStarts from '../../utils/refinedStarts'
import trackGeometry from '../../utils/trackGeometry'

const NO_ZONES: TrainZone[] = []
const NO_STATS: TrainZoneStats[] = []

/**
 * The loop as the map draws it: the one being edited when given, otherwise the gateway's, or the default loop until
 * the gateway answers. Where the zones were learned, their stretches follow the train's crossing times a little as it
 * runs. Worked out again only when the loop or where the zones lie changes.
 * @param editing The loop being edited, if any.
 */
export default function useTrackGeometry(
  editing?: VillageTrack | null
): TrackGeometry {
  const stored = useVillageSettings().data?.config.track ?? DEFAULT_TRACK
  const track = editing ?? stored
  const zones = useSettings().data?.config.zones ?? NO_ZONES
  const stats = useTrain((state) => state.train?.zones ?? NO_STATS)
  const shape = useMemo(() => trackGeometry(track), [track])
  const learned = JSON.stringify(refinedStarts(track.zones, zones, stats))
  return useMemo(
    () => ({ ...shape, zones: JSON.parse(learned) }),
    [shape, learned]
  )
}
