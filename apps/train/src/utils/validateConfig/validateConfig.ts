/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'

import {
  BUTTON_LABEL_LENGTH,
  BUTTON_LIMIT,
  RANGES,
  type Range,
  ZONE_LIMIT,
  ZONE_NAME_LENGTH,
} from '../configLimits'

export type ConfigErrors = Record<string, string>

const CLOCK_TIME = /^([01][0-9]|2[0-3]):[0-5][0-9]$/

const SPEEDS = ['leisurely_speed', 'regular_speed', 'express_speed'] as const

const ZONE_RANGES = {
  approach_speed: RANGES.speed,
  stop_delay_s: RANGES.stopDelay,
  timeout_s: RANGES.zoneTimeout,
}

const TIMETABLE_RANGES = {
  dwell_min_s: RANGES.dwell,
  dwell_max_s: RANGES.dwell,
  reverse_percent: RANGES.percent,
  extra_laps_percent: RANGES.percent,
  pace_percent: RANGES.percent,
  extra_laps_max: RANGES.extraLaps,
}

function wholeNumber(
  errors: ConfigErrors,
  path: string,
  value: number,
  { min, max }: Range
): void {
  if (!Number.isInteger(value) || value < min || value > max) {
    errors[path] = `Enter a whole number from ${min} to ${max}.`
  }
}

function wholeNumbers<T extends Record<keyof R, number>, R extends object>(
  errors: ConfigErrors,
  path: string,
  values: T,
  ranges: R
): void {
  for (const field of Object.keys(ranges) as (keyof R & string)[]) {
    wholeNumber(
      errors,
      `${path}.${field}`,
      values[field],
      ranges[field] as Range
    )
  }
}

function text(
  errors: ConfigErrors,
  path: string,
  value: string,
  max: number
): void {
  if (value.trim() === '') errors[path] = 'Enter a name.'
  else if (value.length > max) errors[path] = `Use ${max} characters or fewer.`
}

function validateZones(config: TrainConfig, errors: ConfigErrors): void {
  if (config.zones.length === 0) errors.zones = 'Add at least one place.'
  if (config.zones.length > ZONE_LIMIT) {
    errors.zones = `Use ${ZONE_LIMIT} places or fewer.`
  }
  if (!config.zones.some((zone) => zone.station)) {
    errors.zones ??= 'Pick at least one station.'
  }
  const sensors = config.zones.map((zone) => zone.sensor)
  config.zones.forEach((zone, index) => {
    const path = `zones.${index}`
    text(errors, `${path}.name`, zone.name, ZONE_NAME_LENGTH)
    wholeNumber(errors, `${path}.sensor`, zone.sensor, RANGES.sensor)
    if (sensors.indexOf(zone.sensor) !== index) {
      errors[`${path}.sensor`] ??= 'Another place uses this track spot.'
    }
    wholeNumbers(errors, path, zone, ZONE_RANGES)
  })
}

function validateTrain(config: TrainConfig, errors: ConfigErrors): void {
  const { train } = config
  wholeNumber(errors, 'train.address', train.address, RANGES.address)
  wholeNumber(errors, 'train.speed_limit', train.speed_limit, RANGES.speed)
}

function validateFunctions(config: TrainConfig, errors: ConfigErrors): void {
  const { functions } = config.train
  if (functions.length > BUTTON_LIMIT) {
    errors['train.functions'] = `Use ${BUTTON_LIMIT} buttons or fewer.`
  }
  if (functions.filter((button) => button.lights).length > 1) {
    errors['train.functions'] ??= 'Pick one button for the lights.'
  }
  const numbers = functions.map((button) => button.number)
  functions.forEach((button, index) => {
    const path = `train.functions.${index}`
    text(errors, `${path}.label`, button.label, BUTTON_LABEL_LENGTH)
    wholeNumber(errors, `${path}.number`, button.number, RANGES.functionNumber)
    if (numbers.indexOf(button.number) !== index) {
      errors[`${path}.number`] ??=
        'Another button uses this button on the train.'
    }
    if (button.lights && button.momentary) {
      errors[`${path}.momentary`] = 'The lights can’t be a hold button.'
    }
  })
}

function validateTimetable(config: TrainConfig, errors: ConfigErrors): void {
  const { timetable } = config
  for (const field of SPEEDS) {
    const path = `timetable.${field}`
    wholeNumber(errors, path, timetable[field], RANGES.tripSpeed)
    if (!errors[path] && timetable[field] > config.train.speed_limit) {
      errors[path] = 'Keep it at or below the top speed.'
    }
  }
  wholeNumbers(errors, 'timetable', timetable, TIMETABLE_RANGES)
  if (
    !errors['timetable.dwell_max_s'] &&
    timetable.dwell_max_s < timetable.dwell_min_s
  ) {
    errors['timetable.dwell_max_s'] = 'Make it at least the shortest wait.'
  }
}

function validateSchedule(config: TrainConfig, errors: ConfigErrors): void {
  const { schedule } = config
  schedule.days.forEach((day, index) => {
    const path = `schedule.days.${index}`
    if (!CLOCK_TIME.test(day.start)) errors[`${path}.start`] = 'Pick a time.'
    if (!CLOCK_TIME.test(day.stop)) errors[`${path}.stop`] = 'Pick a time.'
    if (schedule.enabled && day.enabled && day.start === day.stop) {
      errors[`${path}.stop`] ??= 'Pick a stop time other than the start time.'
    }
  })
  if (schedule.time_zone.trim() === '') {
    errors['schedule.time_zone'] = 'Pick a time zone.'
  }
}

/**
 * Everything wrong with a train configuration, keyed by field path such as `zones.2.sensor` or
 * `schedule.days.4.stop`, in words to show beside the field. Empty when it can be saved.
 * @param config The configuration to check.
 */
export default function validateConfig(config: TrainConfig): ConfigErrors {
  const errors: ConfigErrors = {}
  validateZones(config, errors)
  validateTrain(config, errors)
  validateFunctions(config, errors)
  validateTimetable(config, errors)
  validateSchedule(config, errors)
  return errors
}
