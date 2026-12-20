import { minutesOfDay } from '../clock.ts'
import { hasFlag } from '../options.ts'

/** A stretch of track between two sensors. */
export interface Zone {
  name: string
  sensor: number
  station: boolean
  approach_speed: number
  stop_delay_s: number
  dwell_s: number
  timeout_s: number
}

/** The train's saved setup. */
export interface TrainConfig {
  address: number
  cruise_speed: number
  speed_limit: number
  lights_function: number | null
  zones: Zone[]
  functions: { number: number; label: string; momentary: boolean }[]
  schedule: { enabled: boolean; start: string; end: string; time_zone: string }
  guest_mode: boolean
}

const ZONE_NAMES = [
  'Station',
  'Church',
  'Bridge',
  'Toy Shop',
  'Bakery',
  'Skating Pond',
  'Tunnel',
  'Tree Farm',
]

const fresh = hasFlag('fresh')

const village = (name: string, index: number): Zone => ({
  name: fresh ? `Zone ${index + 1}` : name,
  sensor: index + 1,
  station: !fresh && (index === 0 || index === 4),
  approach_speed: 18,
  stop_delay_s: 2,
  dwell_s: 8,
  timeout_s: 30,
})

const store = {
  saved: !fresh,
  config: {
    address: 2,
    cruise_speed: 40,
    speed_limit: 80,
    lights_function: 0,
    zones: ZONE_NAMES.map(village),
    functions: hasFlag('no-functions')
      ? []
      : [
          { number: 1, label: 'Bell', momentary: true },
          { number: 2, label: 'Whistle', momentary: true },
        ],
    schedule: {
      enabled: true,
      start: '17:00',
      end: '21:00',
      time_zone: 'EST5EDT,M3.2.0,M11.1.0',
    },
    guest_mode: hasFlag('guest'),
  } as TrainConfig,
}

/** The train's settings as `GET /api/train/settings` returns them. */
export const settings = () => ({ saved: store.saved, config: store.config })

/** The train's current setup. */
export const config = () => store.config

/**
 * Save a new setup.
 * @param next The setup to keep.
 */
export function saveConfig(next: TrainConfig): void {
  store.saved = true
  store.config = next
}

/** The zones round the layout, in order. */
export const zones = () => store.config.zones

/**
 * A zone by its number, counted from 1.
 * @param number The zone's number.
 */
export const zone = (number: number) => zones()[number - 1]

/**
 * The zone after this one, going round.
 * @param number The zone's number.
 */
export const nextZone = (number: number) => (number % zones().length) + 1

const minutes = (time: string) => {
  const [hours, mins] = time.split(':').map(Number)
  return hours * 60 + mins
}

/** Whether the show has a schedule and whether it is on now. */
export function showState() {
  const { enabled, start, end } = store.config.schedule
  const from = minutes(start)
  const to = minutes(end)
  const at = minutesOfDay()
  const inside = from <= to ? at >= from && at < to : at >= from || at < to
  return { scheduled: enabled, active: enabled && inside }
}
