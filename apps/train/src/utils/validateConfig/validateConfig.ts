import type { TrainConfig } from '@loconet-gateway/api'

export type ConfigErrors = Record<string, string>

const CLOCK_TIME = /^([01][0-9]|2[0-3]):[0-5][0-9]$/

const SPEEDS = ['leisurely_speed', 'regular_speed', 'express_speed'] as const

const PERCENTS = [
  'reverse_percent',
  'extra_laps_percent',
  'pace_percent',
] as const

function wholeNumber(
  errors: ConfigErrors,
  path: string,
  value: number,
  min: number,
  max: number
): void {
  if (!Number.isInteger(value) || value < min || value > max) {
    errors[path] = `Enter a whole number from ${min} to ${max}.`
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
  if (config.zones.length === 0) errors.zones = 'Add at least one zone.'
  if (config.zones.length > 8) errors.zones = 'Use 8 zones or fewer.'
  if (!config.zones.some((zone) => zone.station)) {
    errors.zones ??= 'Pick at least one station.'
  }
  const sensors = config.zones.map((zone) => zone.sensor)
  config.zones.forEach((zone, index) => {
    const path = `zones.${index}`
    text(errors, `${path}.name`, zone.name, 23)
    wholeNumber(errors, `${path}.sensor`, zone.sensor, 1, 2048)
    if (sensors.indexOf(zone.sensor) !== index) {
      errors[`${path}.sensor`] ??= 'Another zone uses this track spot.'
    }
    wholeNumber(errors, `${path}.approach_speed`, zone.approach_speed, 0, 126)
    wholeNumber(errors, `${path}.stop_delay_s`, zone.stop_delay_s, 0, 600)
    wholeNumber(errors, `${path}.timeout_s`, zone.timeout_s, 5, 600)
  })
}

function validateTrain(config: TrainConfig, errors: ConfigErrors): void {
  wholeNumber(errors, 'address', config.address, 0, 9999)
  wholeNumber(errors, 'speed_limit', config.speed_limit, 0, 126)
  if (config.lights_function !== null) {
    wholeNumber(errors, 'lights_function', config.lights_function, 0, 28)
  }
}

function validateFunctions(config: TrainConfig, errors: ConfigErrors): void {
  if (config.functions.length > 8) errors.functions = 'Use 8 buttons or fewer.'
  const numbers = config.functions.map((button) => button.number)
  config.functions.forEach((button, index) => {
    const path = `functions.${index}`
    text(errors, `${path}.label`, button.label, 15)
    wholeNumber(errors, `${path}.number`, button.number, 0, 28)
    if (numbers.indexOf(button.number) !== index) {
      errors[`${path}.number`] ??=
        'Another button uses this button on the train.'
    }
  })
}

function validateTimetable(config: TrainConfig, errors: ConfigErrors): void {
  const { timetable } = config
  for (const field of SPEEDS) {
    const path = `timetable.${field}`
    wholeNumber(errors, path, timetable[field], 1, 126)
    if (!errors[path] && timetable[field] > config.speed_limit) {
      errors[path] = 'Keep it at or below the top speed.'
    }
  }
  wholeNumber(errors, 'timetable.dwell_min_s', timetable.dwell_min_s, 0, 3600)
  wholeNumber(errors, 'timetable.dwell_max_s', timetable.dwell_max_s, 0, 3600)
  if (
    !errors['timetable.dwell_max_s'] &&
    timetable.dwell_max_s < timetable.dwell_min_s
  ) {
    errors['timetable.dwell_max_s'] = 'Make it at least the shortest wait.'
  }
  for (const field of PERCENTS) {
    wholeNumber(errors, `timetable.${field}`, timetable[field], 0, 100)
  }
  wholeNumber(
    errors,
    'timetable.extra_laps_max',
    timetable.extra_laps_max,
    1,
    3
  )
}

function validateHours(config: TrainConfig, errors: ConfigErrors): void {
  const { hours } = config
  if (!CLOCK_TIME.test(hours.open)) errors['hours.open'] = 'Pick a time.'
  if (!CLOCK_TIME.test(hours.close)) errors['hours.close'] = 'Pick a time.'
  if (hours.enabled && hours.open === hours.close) {
    errors['hours.close'] ??= 'Pick a closing time after the opening time.'
  }
  if (hours.time_zone.trim() === '') {
    errors['hours.time_zone'] = 'Pick a time zone.'
  }
}

/**
 * Everything wrong with a train configuration, keyed by field path such as `zones.2.sensor` or
 * `hours.open`, in words to show beside the field. Empty when it can be saved.
 * @param config The configuration to check.
 */
export default function validateConfig(config: TrainConfig): ConfigErrors {
  const errors: ConfigErrors = {}
  validateZones(config, errors)
  validateTrain(config, errors)
  validateFunctions(config, errors)
  validateTimetable(config, errors)
  validateHours(config, errors)
  return errors
}
