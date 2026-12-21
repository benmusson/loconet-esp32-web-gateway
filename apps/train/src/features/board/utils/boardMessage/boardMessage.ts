/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainStatus } from '@loconet-web-gateway/api'
import { zoneName } from '@loconet-web-gateway/common'

import { opensText } from '../../../../utils/hoursText'

/**
 * The top line of the departure board when no trip is under way: boarding, getting ready, when
 * the station opens, or that the train is not running.
 * @param train The train status.
 * @param config The train configuration, for names and the opening hours.
 * @param locale A BCP 47 locale for times; the browser's when left out.
 */
export default function boardMessage(
  train: TrainStatus,
  config: TrainConfig,
  locale?: string
): string {
  if (train.state === 'boarding' && train.zone !== null) {
    return `Now boarding at ${zoneName(config.zones, train.zone)}`
  }
  if (train.state === 'starting' || train.state === 'locating') {
    return 'The first train is getting ready'
  }
  if (train.hours.scheduled && !train.hours.open) {
    return opensText(config.hours, train.time, locale)
  }
  return 'No train running'
}
