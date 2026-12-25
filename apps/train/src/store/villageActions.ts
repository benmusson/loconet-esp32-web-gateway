/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageConfig } from '@loconet-web-gateway/api'
import { gateway, villageQuery } from '@loconet-web-gateway/common'

import { saveInto } from './saveInto'

/** Save the village layout, and keep what the gateway returns. */
export const saveVillage = saveInto(villageQuery, (config: VillageConfig) =>
  gateway.setVillage(config)
)
