/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { WEEKDAYS, weekdayName } from '@loconet-web-gateway/common'

import type { ConfigErrors } from '../../../../utils/validateConfig'
import settingsPath from '../settingsPath'

/** One thing to fix before the settings can be saved, and where to fix it. */
export interface SettingsProblem {
  path: string
  title: string
  message: string
  link: string | null
}

const FIELDS: Record<string, string> = {
  'train.address': 'Train number',
  'train.speed_limit': 'Top speed',
  'train.functions': 'Buttons',
  zones: 'Places',
  'timetable.dwell_min_s': 'Shortest wait',
  'timetable.dwell_max_s': 'Longest wait',
  'timetable.leisurely_speed': 'Leisurely speed',
  'timetable.regular_speed': 'Regular speed',
  'timetable.express_speed': 'Express speed',
  'timetable.reverse_percent': 'Changing direction',
  'timetable.extra_laps_percent': 'Extra laps',
  'timetable.extra_laps_max': 'Most extra laps',
  'timetable.pace_percent': 'Leisurely or express',
  'schedule.time_zone': 'Time zone',
}

const PLACE_FIELDS: Record<string, string> = {
  name: 'name',
  sensor: 'track spot',
  approach_speed: 'arrival speed',
  stop_delay_s: 'wait before stopping',
  timeout_s: 'time to cross',
}

const BUTTON_FIELDS: Record<string, string> = {
  label: 'label',
  number: 'button on the train',
  momentary: 'hold to use',
}

const DAY_FIELDS: Record<string, string> = {
  start: 'start',
  stop: 'stop',
}

function dayProblem(path: string, message: string): SettingsProblem | null {
  const match = /^schedule\.days\.(\d+)\.(\w+)$/.exec(path)
  if (!match) return null
  const [, at, field] = match
  const day = weekdayName(WEEKDAYS[Number(at)])
  return {
    path,
    title: `${day}: ${DAY_FIELDS[field] ?? field}`,
    message,
    link: settingsPath('schedule'),
  }
}

const PAGES: [RegExp, string][] = [
  [/^schedule\.time_zone$/, settingsPath('clock')],
  [/^schedule\./, settingsPath('schedule')],
  [/^timetable\.dwell_/, settingsPath('timetable')],
  [/^timetable\./, settingsPath('timetable', 'speeds')],
  [/^train\./, settingsPath('train')],
  [/^zones/, settingsPath('places')],
]

const pageFor = (path: string): string | null =>
  PAGES.find(([pattern]) => pattern.test(path))?.[1] ?? null

function itemProblem(
  path: string,
  message: string,
  config: TrainConfig
): SettingsProblem | null {
  const match = /^(zones|train\.functions)\.(\d+)\.(\w+)$/.exec(path)
  if (!match) return null
  const [, list, at, field] = match
  const number = Number(at) + 1
  if (list === 'zones') {
    const name = config.zones[number - 1]?.name.trim() || `Place ${number}`
    return {
      path,
      title: `${name}: ${PLACE_FIELDS[field] ?? field}`,
      message,
      link: settingsPath('places', number),
    }
  }
  const label =
    config.train.functions[number - 1]?.label.trim() || `Button ${number}`
  return {
    path,
    title: `${label}: ${BUTTON_FIELDS[field] ?? field}`,
    message,
    link: settingsPath('buttons', number),
  }
}

/**
 * The problems that stop the settings saving, in words, each with the page to fix it on.
 * @param errors The errors from `validateConfig`.
 * @param config The settings being edited.
 */
export default function settingsProblems(
  errors: ConfigErrors,
  config: TrainConfig
): SettingsProblem[] {
  return Object.entries(errors).map(
    ([path, message]) =>
      itemProblem(path, message, config) ??
      dayProblem(path, message) ?? {
        path,
        title: FIELDS[path] ?? path,
        message,
        link: pageFor(path),
      }
  )
}
