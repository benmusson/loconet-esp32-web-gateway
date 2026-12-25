/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { DataTag, QueryKey } from '@tanstack/react-query'

import { queryClient } from './queryClient'

/**
 * A save that keeps what the gateway returns as the query's data, so the page shows it without fetching again.
 * @param query The query the gateway's answer replaces.
 * @param write Sends the change and resolves to what the gateway now holds.
 * @returns The save.
 */
export function saveInto<Data, Change>(
  query: { queryKey: DataTag<QueryKey, Data, Error> },
  write: (change: Change) => Promise<Data>
): (change: Change) => Promise<void> {
  return async (change) => {
    queryClient.setQueryData(query.queryKey, await write(change))
  }
}
