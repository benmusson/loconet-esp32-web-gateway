import type { TrainConfig } from '@loconet-gateway/api'

export type ConfigErrors = Record<string, string>

const CLOCK_TIME = /^([01][0-9]|2[0-3]):[0-5][0-9]$/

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
  if (config.zones.length === 0) errors.zones = 'Add at least one stop.'
  if (config.zones.length > 8) errors.zones = 'Use 8 stops or fewer.'
  const sensors = config.zones.map((zone) => zone.sensor)
  config.zones.forEach((zone, index) => {
    const path = `zones.${index}`
    text(errors, `${path}.name`, zone.name, 23)
    wholeNumber(errors, `${path}.sensor`, zone.sensor, 1, 2048)
    if (sensors.indexOf(zone.sensor) !== index) {
      errors[`${path}.sensor`] ??= 'Another stop uses this track spot.'
    }
    wholeNumber(errors, `${path}.approach_speed`, zone.approach_speed, 0, 126)
    wholeNumber(errors, `${path}.stop_delay_s`, zone.stop_delay_s, 0, 600)
    wholeNumber(errors, `${path}.dwell_s`, zone.dwell_s, 0, 3600)
    wholeNumber(errors, `${path}.timeout_s`, zone.timeout_s, 5, 600)
  })
}

function validateTrain(config: TrainConfig, errors: ConfigErrors): void {
  wholeNumber(errors, 'address', config.address, 0, 9999)
  wholeNumber(errors, 'speed_limit', config.speed_limit, 0, 126)
  wholeNumber(errors, 'cruise_speed', config.cruise_speed, 0, 126)
  if (!errors.cruise_speed && config.cruise_speed > config.speed_limit) {
    errors.cruise_speed = 'Keep the running speed at or below the top speed.'
  }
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

function validateSchedule(config: TrainConfig, errors: ConfigErrors): void {
  const { schedule } = config
  if (!CLOCK_TIME.test(schedule.start))
    errors['schedule.start'] = 'Pick a time.'
  if (!CLOCK_TIME.test(schedule.end)) errors['schedule.end'] = 'Pick a time.'
  if (schedule.enabled && schedule.start === schedule.end) {
    errors['schedule.end'] ??= 'Pick an end time after the start time.'
  }
  if (schedule.time_zone.trim() === '') {
    errors['schedule.time_zone'] = 'Pick a time zone.'
  }
}

/**
 * Everything wrong with a train configuration, keyed by field path such as `zones.2.sensor` or
 * `schedule.start`, in words to show beside the field. Empty when it can be saved.
 * @param config The configuration to check.
 */
export default function validateConfig(config: TrainConfig): ConfigErrors {
  const errors: ConfigErrors = {}
  validateZones(config, errors)
  validateTrain(config, errors)
  validateFunctions(config, errors)
  validateSchedule(config, errors)
  return errors
}
