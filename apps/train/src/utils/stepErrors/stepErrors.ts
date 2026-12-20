import type { TrainConfig } from '@loconet-gateway/api'

import type { WizardStep } from '../nextStep'
import validateConfig, { type ConfigErrors } from '../validateConfig'

const checkedFields: Record<WizardStep, RegExp> = {
  zones: /^zones(\.\d+\.(name|sensor))?$/,
  stations: /^$/,
  test: /./,
  finish: /./,
}

/**
 * What must be fixed before leaving a step: the zones step checks names and sensor addresses;
 * the test lap saves the configuration, so it and the last step check everything.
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
