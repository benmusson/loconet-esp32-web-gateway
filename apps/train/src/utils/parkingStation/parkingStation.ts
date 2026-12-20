import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'

import nextStation from '../nextStation'

/**
 * The station where the train would park if the show finished now: the station it is arriving at
 * or waiting at, otherwise the next one along the line.
 * @param config The train configuration.
 * @param train The train status.
 * @returns The station's zone number, or null when unknown or there are no stations.
 */
export default function parkingStation(
  config: TrainConfig,
  train: Pick<TrainStatus, 'zone' | 'state'>
): number | null {
  const here = train.zone === null ? null : config.zones[train.zone - 1]
  const stopping = train.state === 'approaching' || train.state === 'dwelling'
  if (stopping && here?.station) return train.zone
  return nextStation(config, train.zone)
}
