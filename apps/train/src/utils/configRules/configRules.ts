/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  type TrainConfig,
  type TrainConfigRule,
  trainConfigProblems,
} from '@loconet-web-gateway/api'

import type { ConfigErrors } from '../schemaErrors'

const WORDS: Record<TrainConfigRule, string> = {
  sensorShared: 'Another place uses this track spot.',
  dwellReversed: 'Make it at least the shortest wait.',
  numberShared: 'Another button uses this button on the train.',
  twoLights: 'Pick one button for the lights.',
  lightsMomentary: 'The lights can’t be a hold button.',
  noStation: 'Pick at least one station.',
  speedOverLimit: 'Keep it at or below the top speed.',
  dayStartsAtStop: 'Pick a stop time other than the start time.',
}

/**
 * What the API schema cannot say about a train configuration because it involves more than one field, in words to
 * show beside the field. The rules are the gateway's own, from trainConfigProblems; only the words are the app's.
 * @param config The configuration to check.
 */
export default function configRules(config: TrainConfig): ConfigErrors {
  const errors: ConfigErrors = {}
  for (const { path, rule } of trainConfigProblems(config)) {
    errors[path] ??= WORDS[rule]
  }
  return errors
}
