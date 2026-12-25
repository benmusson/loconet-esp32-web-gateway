/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { rules } from '@loconet-web-gateway/api/rules'

import configRules from '../configRules'
import formErrors, { type FormErrors } from '../formErrors'
import type { SchemaWords } from '../schemaMessage'

const SECTIONS = ['zones', 'train', 'timetable', 'schedule']

const TIME: SchemaWords = { empty: 'Pick a time.', pattern: 'Pick a time.' }

const WORDS: Record<string, SchemaWords> = {
  zones: { items: 'places', fewest: 'Add at least one place.' },
  'train.functions': { items: 'buttons' },
  'schedule.time_zone': { empty: 'Pick a time zone.' },
  'schedule.days.*.start': TIME,
  'schedule.days.*.stop': TIME,
}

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
export default function validateConfig(config: TrainConfig): FormErrors {
  const errors = formErrors({
    rule: rules.TrainConfig,
    value: config,
    extra: configRules(config),
    words: WORDS,
  })
  return Object.fromEntries(
    Object.entries(errors).sort(([a], [b]) => section(a) - section(b))
  )
}
