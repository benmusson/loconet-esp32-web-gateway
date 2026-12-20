import type { TrainConfig, TrainFunction } from '@loconet-gateway/api'

import functionIcon from '../functionIcon'
import trainButtons from '../trainButtons'

/**
 * The buttons worth keeping at hand on a phone: the bell and the lights, when the train has them.
 * @param config The train configuration.
 */
export default function quickButtons(config: TrainConfig): TrainFunction[] {
  const buttons = trainButtons(config)
  const bell = buttons.find((button) => functionIcon(button.label) === 'bell')
  const lights = buttons.find(
    (button) => button.number === config.lights_function
  )
  return [bell, lights].filter((button) => button !== undefined)
}
