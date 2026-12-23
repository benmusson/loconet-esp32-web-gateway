/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type QueryClient, QueryObserver } from '@tanstack/react-query'

import stateQuery from '../stateQuery'

/** Where a store keeps its state across reloads, and how it reads and writes it as text. */
export interface StoredState<State> {
  storage: 'localStorage' | 'sessionStorage'
  key: string
  read: (text: string | null, initial: State) => State
  write: (state: State) => unknown
  changed?: (before: State, after: State) => boolean
}

/** What a store holds and how actions change it. */
export interface QueryStoreOptions<State extends object, Action> {
  client: QueryClient
  key: string
  initial: State
  reduce: (state: State, action: Action) => State
  stored?: StoredState<State>
}

/** State kept in the query cache, changed only by dispatching actions to its reducer. */
export interface QueryStore<State extends object, Action> {
  query: ReturnType<typeof stateQuery<State, readonly [string]>>
  state: () => State
  dispatch: (action: Action) => void
  watch: (listener: (state: State) => void) => () => void
}

function readText(storage: StoredState<unknown>['storage'], key: string) {
  try {
    return globalThis[storage].getItem(key)
  } catch {
    return null
  }
}

function writeText(
  storage: StoredState<unknown>['storage'],
  key: string,
  value: unknown
) {
  try {
    globalThis[storage].setItem(key, JSON.stringify(value))
  } catch {}
}

const differ = <State>(before: State, after: State) => before !== after

/**
 * A store whose state lives in the query cache, so components read it with `useStateQuery` and code outside React
 * reads, changes and watches it here. With `stored`, it starts from what the browser kept and keeps each change that
 * matters; a browser that refuses storage just starts afresh.
 * @param options The query client, the cache key, the state before anything happens, the reducer and where it is
 * kept.
 * @returns The store.
 */
export default function createQueryStore<State extends object, Action>({
  client,
  key,
  initial,
  reduce,
  stored,
}: QueryStoreOptions<State, Action>): QueryStore<State, Action> {
  const start = stored
    ? stored.read(readText(stored.storage, stored.key), initial)
    : initial
  const query = stateQuery([key] as const, start)
  const state = () => client.getQueryData(query.queryKey) ?? start
  return {
    query,
    state,
    dispatch: (action) => {
      const before = state()
      const after = reduce(before, action)
      if (after === before) return
      client.setQueryData(query.queryKey, after)
      if (stored && (stored.changed ?? differ)(before, after)) {
        writeText(stored.storage, stored.key, stored.write(after))
      }
    },
    watch: (listener) =>
      new QueryObserver(client, query).subscribe((result) =>
        listener(result.data ?? start)
      ),
  }
}
