/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainSettings } from '@loconet-web-gateway/api'
import { type ResourceState, useResource } from '@loconet-web-gateway/ui'

import { settingsResource } from '../../store'

/**
 * The train settings, loaded once and kept for the life of the page.
 */
export default function useSettings(): ResourceState<TrainSettings> {
  return useResource(settingsResource)
}
