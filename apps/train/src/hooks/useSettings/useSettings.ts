/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type ResourceState, useResource } from '@esp32-web/ui'
import type { TrainSettings } from '@loconet-gateway/api'

import { settingsResource } from '../../store'

/**
 * The train settings, loaded once and kept for the life of the page.
 */
export default function useSettings(): ResourceState<TrainSettings> {
  return useResource(settingsResource)
}
