/* SPDX-License-Identifier: GPL-3.0-or-later */
import { rules } from '@loconet-web-gateway/api/rules'

/** The smallest and largest whole number a setting takes. */
export interface Range {
  min: number
  max: number
}

const { TrainConfig, TrainFunction, TrainLoco, TrainTimetable, TrainZone } =
  rules

function range(schema: { minimum?: number; maximum?: number }): Range {
  return { min: schema.minimum ?? 0, max: schema.maximum ?? 0 }
}

const zone = TrainZone.properties
const timetable = TrainTimetable.properties

/** The ranges of the train's number settings, read from the API schema. */
export const RANGES = {
  address: range(TrainLoco.properties.address),
  speed: range(TrainLoco.properties.speed_limit),
  tripSpeed: range(timetable.regular_speed),
  sensor: range(zone.sensor),
  stopDelay: range(zone.stop_delay_s),
  zoneTimeout: range(zone.timeout_s),
  dwell: range(timetable.dwell_min_s),
  percent: range(timetable.reverse_percent),
  extraLaps: range(timetable.extra_laps_max),
  functionNumber: range(TrainFunction.properties.number),
} satisfies Record<string, Range>

/** The most zones the loop can have. */
export const ZONE_LIMIT = TrainConfig.properties.zones.maxItems ?? 0

/** The most extra buttons the home screen can have. */
export const BUTTON_LIMIT = TrainLoco.properties.functions.maxItems ?? 0

/** The longest zone name. */
export const ZONE_NAME_LENGTH = zone.name.maxLength ?? 0

/** The longest button label. */
export const BUTTON_LABEL_LENGTH = TrainFunction.properties.label.maxLength ?? 0

/** Every function number on the train, from 0 to 28. */
export const FUNCTION_NUMBERS = Array.from(
  { length: RANGES.functionNumber.max + 1 },
  (_, number) => number
)
