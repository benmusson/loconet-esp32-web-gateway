/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'

import type { ConfigErrors } from '../schemaErrors'

const SPEEDS = ['leisurely_speed', 'regular_speed', 'express_speed'] as const

function firstUse<T>(values: readonly T[], index: number): boolean {
  return values.indexOf(values[index]) === index
}

function zoneRules(config: TrainConfig, errors: ConfigErrors): void {
  if (!config.zones.some((zone) => zone.station)) {
    errors.zones = 'Pick at least one station.'
  }
  const sensors = config.zones.map((zone) => zone.sensor)
  config.zones.forEach((_, index) => {
    if (!firstUse(sensors, index)) {
      errors[`zones.${index}.sensor`] = 'Another place uses this track spot.'
    }
  })
}

function buttonRules(config: TrainConfig, errors: ConfigErrors): void {
  const { functions } = config.train
  if (functions.filter((button) => button.lights).length > 1) {
    errors['train.functions'] = 'Pick one button for the lights.'
  }
  const numbers = functions.map((button) => button.number)
  functions.forEach((button, index) => {
    const path = `train.functions.${index}`
    if (!firstUse(numbers, index)) {
      errors[`${path}.number`] = 'Another button uses this button on the train.'
    }
    if (button.lights && button.momentary) {
      errors[`${path}.momentary`] = 'The lights can’t be a hold button.'
    }
  })
}

function timetableRules(config: TrainConfig, errors: ConfigErrors): void {
  const { timetable } = config
  for (const field of SPEEDS) {
    if (timetable[field] > config.train.speed_limit) {
      errors[`timetable.${field}`] = 'Keep it at or below the top speed.'
    }
  }
  if (timetable.dwell_max_s < timetable.dwell_min_s) {
    errors['timetable.dwell_max_s'] = 'Make it at least the shortest wait.'
  }
}

function scheduleRules(config: TrainConfig, errors: ConfigErrors): void {
  const { schedule } = config
  schedule.days.forEach((day, index) => {
    if (schedule.enabled && day.enabled && day.start === day.stop) {
      errors[`schedule.days.${index}.stop`] =
        'Pick a stop time other than the start time.'
    }
  })
}

/**
 * What the API schema cannot say about a train configuration because it involves more than one
 * field: at least one station, a different track spot for each place, a different train button
 * for each home screen button, one lights button that is not a hold button, timetable speeds at
 * or below the top speed, a longest wait at least the shortest, and a stop time apart from the
 * start time on each scheduled day.
 * @param config The configuration to check.
 */
export default function configRules(config: TrainConfig): ConfigErrors {
  const errors: ConfigErrors = {}
  zoneRules(config, errors)
  buttonRules(config, errors)
  timetableRules(config, errors)
  scheduleRules(config, errors)
  return errors
}
