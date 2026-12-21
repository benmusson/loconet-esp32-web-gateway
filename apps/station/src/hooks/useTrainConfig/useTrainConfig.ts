/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useResource } from '@esp32-web/ui'
import type { TrainConfig } from '@loconet-gateway/api'

import { trainSettingsResource } from '../../store'

/**
 * The Christmas Train's configuration, or null until the train settings load.
 */
export default function useTrainConfig(): TrainConfig | null {
  return useResource(trainSettingsResource).data?.config ?? null
}
