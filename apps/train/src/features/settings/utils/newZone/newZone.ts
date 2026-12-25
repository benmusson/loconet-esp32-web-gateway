/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'

import rangeAt from '../../../../utils/rangeAt'

/**
 * A new zone to add after the others: named by its number, using the next sensor address and
 * the timings of the zone before it. Given a section's sensor, it uses that and is named after the section.
 * @param zones The zones so far.
 * @param sensor The section to use, if one is known.
 */
export default function newZone(
  zones: readonly TrainZone[],
  sensor?: number
): TrainZone {
  const last = zones.at(-1)
  const number = zones.length + 1
  return {
    name: sensor === undefined ? `Place ${number}` : `Section ${sensor}`,
    sensor:
      sensor ??
      (last ? Math.min(rangeAt('zones.*.sensor').max, last.sensor + 1) : 1),
    station: false,
    approach_speed: last?.approach_speed ?? 15,
    stop_delay_s: last?.stop_delay_s ?? 2,
    timeout_s: last?.timeout_s ?? 30,
  }
}
