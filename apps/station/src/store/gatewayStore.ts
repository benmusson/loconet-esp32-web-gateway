/* SPDX-License-Identifier: GPL-3.0-or-later */
import { createStore } from '@loconet-web-gateway/ui'

import storedHistory from '../utils/storedHistory'
import reducer, { initialState } from './reducer'

const HISTORY_KEY = 'loconet-station-history'

function savedHistory() {
  try {
    return storedHistory(sessionStorage.getItem(HISTORY_KEY))
  } catch {
    return storedHistory(null)
  }
}

export const gatewayStore = createStore(reducer, {
  ...initialState,
  ...savedHistory(),
})

let savedHits = gatewayStore.getState().sensorHits

gatewayStore.subscribe(() => {
  const { sensorHits, historySince } = gatewayStore.getState()
  if (sensorHits === savedHits) return
  savedHits = sensorHits
  try {
    sessionStorage.setItem(
      HISTORY_KEY,
      JSON.stringify({ sensorHits, historySince })
    )
  } catch {}
})
