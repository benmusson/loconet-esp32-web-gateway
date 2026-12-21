/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { GatewayAction } from '@loconet-web-gateway/common'
import { createStore } from '@loconet-web-gateway/ui'

import trainReducer, {
  initialTrainState,
  type TrainAppState,
} from './trainReducer'

export const trainStore = createStore<TrainAppState, GatewayAction>(
  trainReducer,
  initialTrainState
)
