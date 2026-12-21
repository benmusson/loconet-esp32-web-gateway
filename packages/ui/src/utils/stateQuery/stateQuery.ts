/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type QueryKey, queryOptions, skipToken } from '@tanstack/react-query'

/**
 * Query options for state the page writes into the query cache itself, such as what a WebSocket
 * reports, instead of fetching it. It starts as `initial`, never goes stale and is never
 * collected, so `setQueryData` is its only writer.
 * @param queryKey The cache key.
 * @param initial The state before anything is written.
 */
export default function stateQuery<State extends object, Key extends QueryKey>(
  queryKey: Key,
  initial: State
) {
  return queryOptions({
    queryKey,
    queryFn: skipToken,
    initialData: () => initial,
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: Number.POSITIVE_INFINITY,
    structuralSharing: false,
  })
}
