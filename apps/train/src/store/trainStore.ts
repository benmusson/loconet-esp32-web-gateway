/* SPDX-License-Identifier: GPL-3.0-or-later */
import { createStore } from '@esp32-web/ui'
import type { GatewayAction } from '@loconet-gateway/common'

import trainReducer, {
  initialTrainState,
  type TrainAppState,
} from './trainReducer'

export const trainStore = createStore<TrainAppState, GatewayAction>(
  trainReducer,
  initialTrainState
)
