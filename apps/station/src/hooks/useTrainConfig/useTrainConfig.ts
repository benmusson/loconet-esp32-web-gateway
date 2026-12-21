/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainConfig } from '@loconet-web-gateway/api'
import { useResource } from '@loconet-web-gateway/ui'

import { trainSettingsResource } from '../../store'

/**
 * The Christmas Train's configuration, or null until the train settings load.
 */
export default function useTrainConfig(): TrainConfig | null {
  return useResource(trainSettingsResource).data?.config ?? null
}
