/* SPDX-License-Identifier: GPL-3.0-or-later */

import {
  configure,
  createTrain,
  type Train,
} from '../../../src/train/core/index.ts'
import { villageConfig } from '../../../src/train/settings.ts'

/**
 * A village train that knows it is in `zone`, held by the gateway.
 * @param zone The zone it stands in.
 */
export function trainAt(zone: number): Train {
  const train = createTrain(
    villageConfig(() => false),
    7
  )
  configure(train, train.config)
  train.zone = zone
  return train
}
