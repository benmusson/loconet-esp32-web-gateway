/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainFunction, TrainLoco } from '@loconet-web-gateway/api'

/**
 * The train's function buttons: the lights first, then the others in their order.
 * @param config The train configuration, or anything with the train in it.
 */
export default function trainButtons(config: {
  train: Pick<TrainLoco, 'functions'>
}): TrainFunction[] {
  const { functions } = config.train
  return [
    ...functions.filter((button) => button.lights),
    ...functions.filter((button) => !button.lights),
  ]
}
