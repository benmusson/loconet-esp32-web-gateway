/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'

/**
 * Whether the train is standing still at a station, done for the day.
 * @param train The train status.
 * @param config The train configuration, for which zones are stations.
 */
export default function isParked(
  train: TrainStatus,
  config: TrainConfig
): boolean {
  if (train.speed > 0 || train.finishing || train.zone === null) return false
  if (train.state !== 'stopped') return false
  return config.zones[train.zone - 1]?.station ?? false
}
