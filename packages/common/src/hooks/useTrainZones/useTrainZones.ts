/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'
import { useQuery } from '@tanstack/react-query'

import { trainSettingsQuery } from '../../query'

const NO_ZONES: TrainZone[] = []

/** The train's zones in order, the same empty list until the train settings load. */
export default function useTrainZones(): TrainZone[] {
  return useQuery(trainSettingsQuery).data?.config.zones ?? NO_ZONES
}
