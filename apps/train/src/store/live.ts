/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { GatewayAction } from '@loconet-web-gateway/common'
import { createQueryStore } from '@loconet-web-gateway/ui'

import { queryClient } from './queryClient'
import trainReducer, {
  initialTrainState,
  type TrainAppState,
} from './trainReducer'

const live = createQueryStore<TrainAppState, GatewayAction>({
  client: queryClient,
  key: 'live',
  initial: initialTrainState,
  reduce: trainReducer,
})

/** The live gateway state in the query cache, written by the event WebSocket and by responses. */
export const liveQuery = live.query

/** Apply an action to the live state in the query cache. */
export const dispatch = live.dispatch

/** The live state now. */
export const liveState = live.state

/** Call a listener each time the live state changes, outside React; returns a function that stops listening. */
export const watchLive = live.watch
