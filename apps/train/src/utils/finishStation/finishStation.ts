/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'

import nextStation from '../nextStation'

/**
 * The station where the train would stop if the timetable finished now: the one it is heading
 * to while finishing, the one it is arriving at or boarding at, otherwise the next one in its
 * direction.
 * @param config The train configuration.
 * @param train The train status.
 * @returns The station's zone number, or null when unknown or there are no stations.
 */
export default function finishStation(
  config: TrainConfig,
  train: Pick<
    TrainStatus,
    'zone' | 'state' | 'direction' | 'finishing' | 'timetable'
  >
): number | null {
  const trip = train.timetable[0]
  if (train.finishing && trip) return trip.to
  const atStation =
    train.zone !== null && (config.zones[train.zone - 1]?.station ?? false)
  const stopping = train.state === 'arriving' || train.state === 'boarding'
  if (stopping && atStation) return train.zone
  return nextStation(config, train.zone, train.direction)
}
