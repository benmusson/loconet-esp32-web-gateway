/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'

import configRules from '../configRules'
import schemaErrors, { type ConfigErrors } from '../schemaErrors'

export type { ConfigErrors }

const SECTIONS = ['zones', 'train', 'timetable', 'schedule']

function section(path: string): number {
  return SECTIONS.indexOf(path.split('.')[0])
}

/**
 * Everything wrong with a train configuration, keyed by field path such as `zones.2.sensor` or
 * `schedule.days.4.stop`, in words to show beside the field. Empty when it can be saved. A
 * field that breaks the API schema reports that first, and the rules across fields fill in the
 * rest, in the order of the settings: places, train, timetable and schedule.
 * @param config The configuration to check.
 */
export default function validateConfig(config: TrainConfig): ConfigErrors {
  const errors = { ...configRules(config), ...schemaErrors(config) }
  return Object.fromEntries(
    Object.entries(errors).sort(([a], [b]) => section(a) - section(b))
  )
}
