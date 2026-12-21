/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'
import { zoneName } from '@loconet-web-gateway/common'

/**
 * Where the train is in a few words for the driver, such as `At Westgate` or `Heading to
 * Eastbury`, or that it has not been found yet.
 * @param train The train status.
 * @param config The train settings, for the names of the places.
 */
export default function trainWhereabouts(
  train: TrainStatus,
  config: TrainConfig
): string {
  if (train.zone === null || train.zone > config.zones.length) {
    return 'Not found on the track yet'
  }
  if (train.speed > 0 && train.next_zone !== null) {
    return `Heading to ${zoneName(config.zones, train.next_zone)}`
  }
  return `At ${zoneName(config.zones, train.zone)}`
}
