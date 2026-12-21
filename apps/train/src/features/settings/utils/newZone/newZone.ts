/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainZone } from '@loconet-web-gateway/api'

import { RANGES } from '../../../../utils/configLimits'

/**
 * A new zone to add after the others: named by its number, using the next sensor address and
 * the timings of the zone before it.
 * @param zones The zones so far.
 */
export default function newZone(zones: readonly TrainZone[]): TrainZone {
  const last = zones.at(-1)
  const number = zones.length + 1
  return {
    name: `Place ${number}`,
    sensor: last ? Math.min(RANGES.sensor.max, last.sensor + 1) : 1,
    station: false,
    approach_speed: last?.approach_speed ?? 15,
    stop_delay_s: last?.stop_delay_s ?? 2,
    timeout_s: last?.timeout_s ?? 30,
  }
}
