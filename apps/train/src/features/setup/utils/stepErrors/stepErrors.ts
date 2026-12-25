/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainConfig } from '@loconet-web-gateway/api'
import type { FormErrors } from '../../../../utils/formErrors'

import validateConfig from '../../../../utils/validateConfig'
import type { WizardStep } from '../nextStep'

const checkedFields: Record<WizardStep, RegExp> = {
  welcome: /^$/,
  track: /^(train\.(address|speed_limit)|timetable\.\w+_speed)$/,
  lap: /^$/,
  stops: /^zones(\.\d+\.(name|sensor))?$/,
  schedule: /^schedule\./,
  done: /./,
}

/**
 * What must be fixed before leaving a step: the train step checks the train number and speeds,
 * the zones step the names, track spots and stations, the schedule step the schedule, and the last
 * step, which saves, everything.
 * @param step The current step.
 * @param config The configuration being set up.
 */
export default function stepErrors(
  step: WizardStep,
  config: TrainConfig
): FormErrors {
  return Object.fromEntries(
    Object.entries(validateConfig(config)).filter(([path]) =>
      checkedFields[step].test(path)
    )
  )
}
