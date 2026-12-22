/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageConfig } from '@loconet-web-gateway/api'
import { gateway, villageQuery } from '@loconet-web-gateway/common'

import { queryClient } from './queryClient'

/**
 * Save the village layout, and keep what the gateway returns.
 * @param config The layout to save.
 */
export async function saveVillage(config: VillageConfig) {
  queryClient.setQueryData(
    villageQuery.queryKey,
    await gateway.setVillage(config)
  )
}
