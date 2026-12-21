/* SPDX-License-Identifier: GPL-3.0-or-later */

import { TrainConfig } from '@loconet-web-gateway/api'
import { Value } from '@sinclair/typebox/value'

/** Whether the simulator was started with a flag, such as `fresh` for `--fresh`. */
export type Flags = (name: string) => boolean

/** The saved train settings, as `GET /api/train/settings` returns them. */
export interface SettingsStore {
  saved: boolean
  config: TrainConfig
}

const VILLAGE = [
  'Church',
  'Eastgate',
  'Bridge',
  'Westbury',
  'Toy Shop',
  'Skating Pond',
  'Tunnel',
  'Tree Farm',
]
const VILLAGE_STATIONS = [2, 4]

/** The settings a gateway that has never been set up uses: the API schema's defaults. */
const freshConfig = (): TrainConfig => Value.Create(TrainConfig)

/**
 * The village the simulator comes set up with: eight zones round the village with stations at
 * Eastgate and Westbury, a bell and a whistle, and opening hours in the evening.
 * @param flags The simulator's flags.
 */
export function villageConfig(flags: Flags): TrainConfig {
  const fresh = freshConfig()
  const fast = flags('fast')
  return {
    ...fresh,
    zones: VILLAGE.map((name, index) => ({
      name,
      sensor: index + 1,
      station: VILLAGE_STATIONS.includes(index + 1),
      approach_speed: 15,
      stop_delay_s: 2,
      timeout_s: 30,
    })),
    functions: flags('no-functions')
      ? []
      : [
          { number: 1, label: 'Bell', momentary: true },
          { number: 2, label: 'Whistle', momentary: true },
        ],
    timetable: {
      ...fresh.timetable,
      dwell_min_s: fast ? 4 : 15,
      dwell_max_s: fast ? 10 : 45,
    },
    hours: {
      ...fresh.hours,
      enabled: true,
      time_zone: 'EST5EDT,M3.2.0,M11.1.0',
    },
    guest_mode: flags('guest'),
  }
}

/**
 * The settings the simulator starts with: the schema's defaults with `--fresh`, the village otherwise.
 * @param flags The simulator's flags.
 */
export const createSettings = (flags: Flags): SettingsStore =>
  flags('fresh')
    ? { saved: false, config: freshConfig() }
    : { saved: true, config: villageConfig(flags) }
