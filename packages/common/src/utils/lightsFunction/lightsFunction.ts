/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainLoco } from '@loconet-web-gateway/api'

/**
 * The number of the function the timetable turns on and off as the train's lights, or null when
 * no function is the lights.
 * @param train The train.
 */
export default function lightsFunction(
  train: Pick<TrainLoco, 'functions'>
): number | null {
  return train.functions.find((button) => button.lights)?.number ?? null
}
