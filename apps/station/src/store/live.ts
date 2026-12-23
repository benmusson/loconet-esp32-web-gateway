/* SPDX-License-Identifier: GPL-3.0-or-later */
import { createQueryStore } from '@loconet-web-gateway/ui'

import storedHistory from '../utils/storedHistory'
import { queryClient } from './queryClient'
import reducer, {
  initialState,
  type StationAction,
  type StationState,
} from './reducer'

const live = createQueryStore<StationState, StationAction>({
  client: queryClient,
  key: 'live',
  initial: initialState,
  reduce: reducer,
  stored: {
    storage: 'sessionStorage',
    key: 'loconet-station-history',
    read: (text, initial) => ({ ...initial, ...storedHistory(text) }),
    write: ({ sensorHits, historySince }) => ({ sensorHits, historySince }),
    changed: (before, after) => after.sensorHits !== before.sensorHits,
  },
})

/**
 * The live gateway state in the query cache, written by the event WebSocket and by responses,
 * with the sensor history kept in session storage across reloads.
 */
export const liveQuery = live.query

/** The live state now. */
export const liveState = live.state

/** Apply an action to the live state in the query cache. */
export const dispatch = live.dispatch
