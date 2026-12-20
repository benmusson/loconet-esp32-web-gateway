import type { TrainConfig } from '@loconet-gateway/api'

import type { WizardStep } from '../nextStep'
import validateConfig, { type ConfigErrors } from '../validateConfig'

const checkedFields: Record<WizardStep, RegExp> = {
  welcome: /^$/,
  track: /^(address|cruise_speed|speed_limit)$/,
  lap: /^$/,
  stops: /^zones(\.\d+\.(name|sensor))?$/,
  times: /^schedule\./,
  done: /./,
}

/**
 * What must be fixed before leaving a step: the train step checks the train number and speeds,
 * the stops step the names and track spots, the times step the schedule, and the last step,
 * which saves, everything.
 * @param step The current step.
 * @param config The configuration being set up.
 */
export default function stepErrors(
  step: WizardStep,
  config: TrainConfig
): ConfigErrors {
  return Object.fromEntries(
    Object.entries(validateConfig(config)).filter(([path]) =>
      checkedFields[step].test(path)
    )
  )
}
