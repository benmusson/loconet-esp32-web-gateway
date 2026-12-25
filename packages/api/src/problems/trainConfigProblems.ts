/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '../schemas'

/** A rule a train configuration breaks across more than one field. */
export type TrainConfigRule =
  | 'sensorShared'
  | 'dwellReversed'
  | 'numberShared'
  | 'twoLights'
  | 'lightsMomentary'
  | 'noStation'
  | 'speedOverLimit'
  | 'dayStartsAtStop'

/** Where a train configuration breaks a rule, as a field path such as `zones.2.sensor`, and which rule. */
export interface TrainConfigProblem {
  path: string
  rule: TrainConfigRule
}

const MESSAGES: Record<Exclude<TrainConfigRule, 'speedOverLimit'>, string> = {
  sensorShared: 'Two zones share a sensor',
  dwellReversed: 'dwell_min_s is more than dwell_max_s',
  numberShared: 'Two functions share a number',
  twoLights: 'More than one function is the lights',
  lightsMomentary: 'The lights function is momentary',
  noStation: 'No zone is a station',
  dayStartsAtStop: 'A scheduled day starts and stops at the same time',
}

const SPEEDS = ['leisurely_speed', 'regular_speed', 'express_speed'] as const

const repeats = <T>(values: readonly T[], index: number) =>
  values.indexOf(values[index]) !== index

function zoneProblems({ zones }: TrainConfig): TrainConfigProblem[] {
  const sensors = zones.map((zone) => zone.sensor)
  return zones.flatMap((_, index) =>
    repeats(sensors, index)
      ? [{ path: `zones.${index}.sensor`, rule: 'sensorShared' as const }]
      : []
  )
}

function functionProblems({ train }: TrainConfig): TrainConfigProblem[] {
  const numbers = train.functions.map((button) => button.number)
  const lights = train.functions.filter((button) => button.lights)
  return [
    ...train.functions.flatMap((_, index) =>
      repeats(numbers, index)
        ? [
            {
              path: `train.functions.${index}.number`,
              rule: 'numberShared' as const,
            },
          ]
        : []
    ),
    ...(lights.length > 1
      ? [{ path: 'train.functions', rule: 'twoLights' as const }]
      : []),
    ...train.functions.flatMap((button, index) =>
      button.lights && button.momentary
        ? [
            {
              path: `train.functions.${index}.momentary`,
              rule: 'lightsMomentary' as const,
            },
          ]
        : []
    ),
  ]
}

function laterProblems(config: TrainConfig): TrainConfigProblem[] {
  const { timetable, train, schedule } = config
  return [
    ...(config.zones.some((zone) => zone.station)
      ? []
      : [{ path: 'zones', rule: 'noStation' as const }]),
    ...SPEEDS.flatMap((field) =>
      timetable[field] > train.speed_limit
        ? [{ path: `timetable.${field}`, rule: 'speedOverLimit' as const }]
        : []
    ),
    ...schedule.days.flatMap((day, index) =>
      schedule.enabled && day.enabled && day.start === day.stop
        ? [
            {
              path: `schedule.days.${index}.stop`,
              rule: 'dayStartsAtStop' as const,
            },
          ]
        : []
    ),
  ]
}

/**
 * Every rule a train configuration breaks across more than one field, in the order the firmware's train_config_problem
 * checks them: a sensor for each zone, the shortest wait no longer than the longest, a number for each function, one
 * lights function that isn't momentary, at least one station, timetable speeds at or below the top speed, and a stop
 * time apart from the start time on each scheduled day.
 * @param config The configuration.
 */
export function trainConfigProblems(config: TrainConfig): TrainConfigProblem[] {
  const dwell: TrainConfigProblem[] =
    config.timetable.dwell_min_s > config.timetable.dwell_max_s
      ? [{ path: 'timetable.dwell_max_s', rule: 'dwellReversed' }]
      : []
  return [
    ...zoneProblems(config),
    ...dwell,
    ...functionProblems(config),
    ...laterProblems(config),
  ]
}

/**
 * What the gateway answers for a broken rule, as train_config_problem words it.
 * @param problem The rule and where it is broken.
 */
export function trainConfigMessage({ path, rule }: TrainConfigProblem): string {
  if (rule !== 'speedOverLimit') return MESSAGES[rule]
  return `${path.split('.')[1]} is more than speed_limit`
}

/**
 * What the gateway answers when a train configuration breaks a rule, or null when it breaks none.
 * @param config The configuration.
 */
export function trainConfigProblem(config: TrainConfig): string | null {
  const [first] = trainConfigProblems(config)
  return first ? trainConfigMessage(first) : null
}
