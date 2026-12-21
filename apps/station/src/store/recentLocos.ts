/* SPDX-License-Identifier: GPL-3.0-or-later */
import { stateQuery } from '@loconet-web-gateway/ui'

import rememberLoco from '../utils/rememberLoco'
import storedLocos from '../utils/storedLocos'
import { queryClient } from './queryClient'

const RECENT_KEY = 'loconet-station-recent-locos'

function readSaved(): number[] {
  try {
    return storedLocos(localStorage.getItem(RECENT_KEY))
  } catch {
    return []
  }
}

/** The locos driven most recently on this browser, newest first, kept in local storage. */
export const recentLocosQuery = stateQuery(
  ['recent-locos'] as const,
  readSaved()
)

/**
 * Put a loco at the front of the recent locos.
 * @param address The loco's address.
 */
export function rememberRecentLoco(address: number): void {
  const recent = rememberLoco(
    queryClient.getQueryData(recentLocosQuery.queryKey) ?? [],
    address
  )
  queryClient.setQueryData(recentLocosQuery.queryKey, recent)
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent))
  } catch {}
}
