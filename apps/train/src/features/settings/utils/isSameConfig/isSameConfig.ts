/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'

/**
 * Whether two configurations hold the same settings, for telling whether there are unsaved
 * changes.
 * @param a One configuration.
 * @param b The other.
 */
export default function isSameConfig(a: TrainConfig, b: TrainConfig): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}
