/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  TRAIN_DAYS,
  TRAIN_FUNCTION_LIMIT,
  type TrainConfig,
  type TrainFunction,
  type TrainTimetable,
  type TrainZone,
} from '@loconet-web-gateway/api'

interface Version3Function {
  number: number
  label: string
  momentary: boolean
}

interface Version3Config {
  address: number
  speed_limit: number
  lights_function: number | null
  zones: TrainZone[]
  functions: Version3Function[]
  timetable: TrainTimetable
  hours: { enabled: boolean; open: string; close: string; time_zone: string }
}

interface DailyHoursConfig extends Omit<TrainConfig, 'schedule'> {
  hours: {
    enabled: boolean
    days: { enabled: boolean; open: string; close: string }[]
    time_zone: string
  }
}

interface EarlierConfig
  extends Omit<Version3Config, 'zones' | 'timetable' | 'hours'> {
  cruise_speed: number
  zones: (TrainZone & { dwell_s?: number })[]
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

function isCurrent(value: Record<string, unknown>): boolean {
  return (
    Array.isArray(value.zones) &&
    isObject(value.train) &&
    Array.isArray(value.train.functions) &&
    isObject(value.timetable) &&
    isObject(value.schedule) &&
    Array.isArray(value.schedule.days)
  )
}

function hasDailyHours(value: Record<string, unknown>): boolean {
  return (
    isObject(value.train) &&
    isObject(value.hours) &&
    Array.isArray(value.hours.days)
  )
}

function hasLoco(value: Record<string, unknown>): boolean {
  return (
    Array.isArray(value.zones) &&
    Array.isArray(value.functions) &&
    typeof value.address === 'number'
  )
}

function withoutRetiredSettings({
  train,
  zones,
  timetable,
  schedule,
}: TrainConfig): TrainConfig {
  return { train, zones, timetable, schedule }
}

function fromDailyHours({
  train,
  zones,
  timetable,
  hours,
}: DailyHoursConfig): TrainConfig {
  return {
    train,
    zones,
    timetable,
    schedule: {
      enabled: hours.enabled,
      days: hours.days.map(({ enabled, open, close }) => ({
        enabled,
        start: open,
        stop: close,
      })),
      time_zone: hours.time_zone,
    },
  }
}

function fromEarlier(config: EarlierConfig): Version3Config {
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

function functionsWithLights(
  functions: Version3Function[],
  lights: number | null
): TrainFunction[] {
  const marked = functions.map((button) =>
    button.number === lights
      ? { ...button, momentary: false, lights: true }
      : { ...button, lights: false }
  )
  const missing =
    lights !== null &&
    !functions.some((button) => button.number === lights) &&
    functions.length < TRAIN_FUNCTION_LIMIT
  return missing
    ? [
        ...marked,
        { number: lights, label: 'Lights', momentary: false, lights: true },
      ]
    : marked
}

function fromVersion3(config: Version3Config): TrainConfig {
  const { address, speed_limit, lights_function, functions } = config
  const { enabled, open, close, time_zone } = config.hours
  return {
    train: {
      address,
      speed_limit,
      functions: functionsWithLights(functions, lights_function),
    },
    zones: config.zones,
    timetable: config.timetable,
    schedule: {
      enabled,
      days: Array.from({ length: TRAIN_DAYS }, () => ({
        enabled: true,
        start: open,
        stop: close,
      })),
      time_zone,
    },
  }
}

/**
 * A train configuration read from a file, brought up to date. One saved before the timetable,
 * with a running speed and a daily start and end, gets a timetable from its running speed and wait,
 * and a schedule from its start and end. One with a single opening and closing time under `hours`
 * gets them as the start and stop of every day of the week, and its loco and buttons move under
 * `train`, with the lights function marked among them, or added when no button had its number.
 * One with each day's opening and closing times under `hours` gets them as the days' start and
 * stop. Settings the train no longer has, such as guest mode, are left behind.
 * @param value The parsed file contents.
 * @returns The configuration, or null when it does not look like one.
 */
export default function upgradeConfig(value: unknown): TrainConfig | null {
  if (!isObject(value)) return null
  if (isCurrent(value)) {
    return withoutRetiredSettings(value as unknown as TrainConfig)
  }
  if (hasDailyHours(value)) {
    return withoutRetiredSettings(
      fromDailyHours(value as unknown as DailyHoursConfig)
    )
  }
  if (!hasLoco(value)) return null
  if (isObject(value.timetable) && isObject(value.hours)) {
    return fromVersion3(value as unknown as Version3Config)
  }
  if (typeof value.cruise_speed === 'number' && isObject(value.schedule)) {
    return fromVersion3(fromEarlier(value as unknown as EarlierConfig))
  }
  return null
}
