/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { trainSettingsQuery } from '@loconet-web-gateway/common'
import { useQuery } from '@tanstack/react-query'

/**
 * The Christmas Train's configuration, or null until the train settings load.
 */
export default function useTrainConfig(): TrainConfig | null {
  return useQuery(trainSettingsQuery).data?.config ?? null
}
