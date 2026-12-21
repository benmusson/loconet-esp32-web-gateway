/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface Store<State, Action> {
  getState: () => State
  dispatch: (action: Action) => void
  subscribe: (listener: () => void) => () => void
}

/**
 * A state container driven by a reducer, living outside React so components can subscribe to
 * just the part they show.
 * @param reducer Returns the next state for an action; must not change the state it is given.
 * @param initialState The state before the first action.
 */
export default function createStore<State, Action>(
  reducer: (state: State, action: Action) => State,
  initialState: State
): Store<State, Action> {
  let state = initialState
  const listeners = new Set<() => void>()
  return {
    getState: () => state,
    dispatch(action) {
      const next = reducer(state, action)
      if (next === state) return
      state = next
      for (const listener of listeners) listener()
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
