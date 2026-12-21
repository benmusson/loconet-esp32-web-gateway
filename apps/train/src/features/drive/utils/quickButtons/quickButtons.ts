/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainFunction } from '@loconet-web-gateway/api'
import { trainButtons } from '@loconet-web-gateway/common'

import functionIcon from '../../../../utils/functionIcon'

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
