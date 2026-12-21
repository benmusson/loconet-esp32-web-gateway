/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'

/**
 * The configuration for the off season: opening hours turned off, everything else kept.
 * @param config The configuration in use.
 */
export default function packedUp(config: TrainConfig): TrainConfig {
  return { ...config, hours: { ...config.hours, enabled: false } }
}
