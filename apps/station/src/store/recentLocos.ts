/* SPDX-License-Identifier: GPL-3.0-or-later */
import { createStore } from '@esp32-web/ui'

import rememberLoco from '../utils/rememberLoco'
import storedLocos from '../utils/storedLocos'

const RECENT_KEY = 'loconet-station-recent-locos'

function readSaved(): number[] {
  try {
    return storedLocos(localStorage.getItem(RECENT_KEY))
  } catch {
    return []
  }
}

export const recentLocosStore = createStore(rememberLoco, readSaved())

recentLocosStore.subscribe(() => {
  try {
    localStorage.setItem(
      RECENT_KEY,
      JSON.stringify(recentLocosStore.getState())
    )
  } catch {}
})
