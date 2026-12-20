import type { TrainConfig, TrainFunction } from '@loconet-gateway/api'

import functionIcon from '../functionIcon'
import trainButtons from '../trainButtons'

/**
 * The buttons worth keeping at hand on a phone: the lights and the bell, in the order
 * of the full row, when the train has them.
 * @param config The train configuration.
 */
export default function quickButtons(config: TrainConfig): TrainFunction[] {
  const buttons = trainButtons(config)
  const bell = buttons.find((button) => functionIcon(button.label) === 'bell')
  const lights = buttons.find(
    (button) => button.number === config.lights_function
  )
  return [lights, bell].filter((button) => button !== undefined)
}
