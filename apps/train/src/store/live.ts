/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { GatewayAction } from '@loconet-web-gateway/common'
import { stateQuery } from '@loconet-web-gateway/ui'
import { QueryObserver } from '@tanstack/react-query'

import { queryClient } from './queryClient'
import trainReducer, {
  initialTrainState,
  type TrainAppState,
} from './trainReducer'

/** The live gateway state in the query cache, written by the event WebSocket and by responses. */
export const liveQuery = stateQuery(['live'] as const, initialTrainState)

/**
 * Apply an action to the live state in the query cache.
 * @param action What happened.
 */
export function dispatch(action: GatewayAction): void {
  queryClient.setQueryData(liveQuery.queryKey, (state) =>
    trainReducer(state ?? initialTrainState, action)
  )
}

/** The live state now. */
export function liveState(): TrainAppState {
  return queryClient.getQueryData(liveQuery.queryKey) ?? initialTrainState
}

/**
 * Call `listener` each time the live state changes, outside React.
 * @returns A function that stops listening.
 */
export function watchLive(listener: (state: TrainAppState) => void) {
  return new QueryObserver(queryClient, liveQuery).subscribe((result) =>
    listener(result.data ?? initialTrainState)
  )
}
