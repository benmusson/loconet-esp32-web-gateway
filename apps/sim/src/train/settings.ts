import type { TrainConfig, TrainZone } from '@loconet-gateway/api'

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
const ZONE_COUNT = VILLAGE.length

const zone = (
  name: string,
  sensor: number,
  station: boolean,
  approach_speed: number,
  stop_delay_s: number
): TrainZone => ({
  name,
  sensor,
  station,
  approach_speed,
  stop_delay_s,
  timeout_s: 30,
})

const numbers = Array.from({ length: ZONE_COUNT }, (_, index) => index + 1)

/** The settings a gateway that has never been set up uses: the API schema's defaults. */
export const freshConfig = (): TrainConfig => ({
  address: 2,
  speed_limit: 80,
  lights_function: 0,
  zones: numbers.map((number) => {
    const station = VILLAGE_STATIONS.indexOf(number)
    const name = station < 0 ? `Zone ${number}` : `Station ${station + 1}`
    return zone(name, number, station >= 0, 20, 3)
  }),
  functions: [{ number: 0, label: 'Lights', momentary: false }],
  timetable: {
    regular_speed: 40,
    leisurely_speed: 25,
    express_speed: 60,
    dwell_min_s: 15,
    dwell_max_s: 45,
    reverse_percent: 30,
    extra_laps_percent: 25,
    extra_laps_max: 2,
    pace_percent: 50,
  },
  hours: { enabled: false, open: '17:00', close: '21:00', time_zone: 'UTC0' },
  guest_mode: false,
})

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
    zones: VILLAGE.map((name, index) =>
      zone(name, index + 1, VILLAGE_STATIONS.includes(index + 1), 15, 2)
    ),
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
      enabled: true,
      open: '17:00',
      close: '21:00',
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
