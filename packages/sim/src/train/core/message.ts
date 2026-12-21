/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Train } from './types.ts'

const zoneName = (train: Train, zone: number | null) =>
  zone === null ? 'the next zone' : train.config.zones[zone - 1].name

/**
 * The train's problem in plain words, as the firmware words it, or null.
 * @param train The train.
 */
export function messageText(train: Train): string | null {
  const zone = zoneName(train, train.message_zone)
  const { address } = train.config.train
  switch (train.message) {
    case 'stalled':
      return `Stopped: the train didn't reach ${zone} in time`
    case 'not_found':
      return 'Stopped: no zone detected the train'
    case 'zone_skipped':
      return `${zone} didn't detect the train`
    case 'no_control':
      return `Couldn't take control of loco ${address}`
    case 'power_off':
      return 'Stopped: track power went off'
    case 'taken_over':
      return `Stopped: another throttle took loco ${address}`
    default:
      return null
  }
}
