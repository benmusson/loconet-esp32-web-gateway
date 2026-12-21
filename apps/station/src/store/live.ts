/* SPDX-License-Identifier: GPL-3.0-or-later */
import { stateQuery } from '@loconet-web-gateway/ui'

import storedHistory from '../utils/storedHistory'
import { queryClient } from './queryClient'
import reducer, {
  initialState,
  type StationAction,
  type StationState,
} from './reducer'

const HISTORY_KEY = 'loconet-station-history'

function savedHistory() {
  try {
    return storedHistory(sessionStorage.getItem(HISTORY_KEY))
  } catch {
    return storedHistory(null)
  }
}

function saveHistory({ sensorHits, historySince }: StationState) {
  try {
    sessionStorage.setItem(
      HISTORY_KEY,
      JSON.stringify({ sensorHits, historySince })
    )
  } catch {}
}

const startState: StationState = { ...initialState, ...savedHistory() }

/**
 * The live gateway state in the query cache, written by the event WebSocket and by responses,
 * with the sensor history kept in session storage across reloads.
 */
export const liveQuery = stateQuery(['live'] as const, startState)

/** The live state now. */
export function liveState(): StationState {
  return queryClient.getQueryData(liveQuery.queryKey) ?? startState
}

/**
 * Apply an action to the live state in the query cache.
 * @param action What happened.
 */
export function dispatch(action: StationAction): void {
  const before = liveState()
  const after = reducer(before, action)
  if (after === before) return
  queryClient.setQueryData(liveQuery.queryKey, after)
  if (after.sensorHits !== before.sensorHits) saveHistory(after)
}
