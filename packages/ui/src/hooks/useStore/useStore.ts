/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useSyncExternalStore } from 'react'

import type { Store } from '../../utils/createStore'

/**
 * The part of a store's state that `select` picks, re-rendering only when that part changes.
 * @param store The store.
 * @param select Returns a part of the state as it is stored, not a new object.
 */
export default function useStore<State, Action, Selected>(
  store: Store<State, Action>,
  select: (state: State) => Selected
): Selected {
  const read = () => select(store.getState())
  return useSyncExternalStore(store.subscribe, read, read)
}
