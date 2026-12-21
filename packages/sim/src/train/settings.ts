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
  'Holly Lane',
  'Westgate',
  'Curiosity Shop',
  'Eastbury',
  'Crowntree Inn',
  'Village Church',
  'Toy Shop',
  'Bakery',
]
const VILLAGE_STATIONS = [2, 4]

/** The settings a gateway that has never been set up uses: the API schema's defaults. */
const freshConfig = (): TrainConfig => Value.Create(TrainConfig)

function villageButtons(flags: Flags, fresh: TrainConfig) {
  if (flags('no-functions')) return []
  if (!flags('extra-buttons')) return fresh.functions
  return [
    ...fresh.functions,
    { number: 1, label: 'Bell', momentary: true },
    { number: 2, label: 'Whistle', momentary: true },
  ]
}

/**
 * The village the simulator comes set up with: eight zones round the village with stations at
 * Westgate and Eastbury, the lights as the only button (as on the real train; two more with
 * `--extra-buttons`, none with `--no-functions`), and opening hours in the evening.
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
    lights_function: flags('no-functions') ? null : fresh.lights_function,
    functions: villageButtons(flags, fresh),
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
