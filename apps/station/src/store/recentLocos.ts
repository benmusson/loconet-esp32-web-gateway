/* SPDX-License-Identifier: GPL-3.0-or-later */
import { createQueryStore } from '@loconet-web-gateway/ui'

import rememberLoco from '../utils/rememberLoco'
import storedLocos from '../utils/storedLocos'
import { queryClient } from './queryClient'

const recentLocos = createQueryStore<number[], number>({
  client: queryClient,
  key: 'recent-locos',
  initial: [],
  reduce: rememberLoco,
  stored: {
    storage: 'localStorage',
    key: 'loconet-station-recent-locos',
    read: storedLocos,
    write: (recent) => recent,
  },
})

/** The locos driven most recently on this browser, newest first, kept in local storage. */
export const recentLocosQuery = recentLocos.query

/** Put a loco, by its address, at the front of the recent locos. */
export const rememberRecentLoco = recentLocos.dispatch
