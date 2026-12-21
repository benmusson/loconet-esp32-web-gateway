/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  TrainConfig,
  TrainTimetable,
  TrainZone,
} from '@loconet-web-gateway/api'

interface EarlierConfig {
  address: number
  speed_limit: number
  lights_function: number | null
  cruise_speed: number
  zones: (TrainZone & { dwell_s?: number })[]
  functions: TrainConfig['functions']
  schedule: { enabled: boolean; start: string; end: string; time_zone: string }
}

export const TIMETABLE_DEFAULTS: Omit<
  TrainTimetable,
  'regular_speed' | 'leisurely_speed' | 'express_speed'
> = {
  dwell_min_s: 15,
  dwell_max_s: 45,
  reverse_percent: 30,
  extra_laps_percent: 25,
  extra_laps_max: 2,
  pace_percent: 50,
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function hasBasics(value: Record<string, unknown>): boolean {
  return (
    Array.isArray(value.zones) &&
    Array.isArray(value.functions) &&
    typeof value.address === 'number'
  )
}

function withoutRetiredSettings({
  address,
  speed_limit,
  lights_function,
  zones,
  functions,
  timetable,
  hours,
}: TrainConfig): TrainConfig {
  return {
    address,
    speed_limit,
    lights_function,
    zones,
    functions,
    timetable,
    hours,
  }
}

function fromEarlier(config: EarlierConfig): TrainConfig {
  const { address, speed_limit, lights_function, functions } = config
  const { cruise_speed, schedule, zones } = config
  const dwell = zones.find((zone) => zone.station)?.dwell_s ?? 20
  return {
    address,
    speed_limit,
    lights_function,
    zones: zones.map(({ dwell_s: _, ...zone }) => zone),
    timetable: {
      ...TIMETABLE_DEFAULTS,
      regular_speed: cruise_speed,
      leisurely_speed: Math.max(1, Math.round(cruise_speed * 0.65)),
      express_speed: Math.min(
        config.speed_limit,
        Math.round(cruise_speed * 1.4)
      ),
      dwell_min_s: Math.round(dwell * 0.75),
      dwell_max_s: Math.round(dwell * 1.5),
    },
    functions,
    hours: {
      enabled: schedule.enabled,
      open: schedule.start,
      close: schedule.end,
      time_zone: schedule.time_zone,
    },
  }
}

/**
 * A train configuration read from a file, brought up to date: one saved before the timetable,
 * with a running speed and a daily schedule, gets a timetable from its running speed and wait,
 * and opening hours from its schedule. Settings the train no longer has, such as guest mode, are
 * left behind.
 * @param value The parsed file contents.
 * @returns The configuration, or null when it does not look like one.
 */
export default function upgradeConfig(value: unknown): TrainConfig | null {
  if (!isObject(value) || !hasBasics(value)) return null
  if (isObject(value.timetable) && isObject(value.hours)) {
    return withoutRetiredSettings(value as unknown as TrainConfig)
  }
  if (typeof value.cruise_speed === 'number' && isObject(value.schedule)) {
    return fromEarlier(value as unknown as EarlierConfig)
  }
  return null
}
