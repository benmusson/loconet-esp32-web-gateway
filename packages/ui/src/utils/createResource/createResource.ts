/* SPDX-License-Identifier: GPL-3.0-or-later */
import errorMessage from '../errorMessage'

export interface ResourceState<T> {
  data: T | undefined
  error: string | null
  loading: boolean
}

export interface Resource<T> {
  getState: () => ResourceState<T>
  subscribe: (listener: () => void) => () => void
  load: () => Promise<void>
  reload: () => Promise<void>
  set: (data: T) => void
}

/**
 * Data fetched once and kept for the life of the page, so a view that shows it again renders at
 * once instead of loading. Reloading keeps the old data on screen until the new data arrives.
 * @param loader Fetches the data.
 * @returns `load` fetches unless the data is already loaded or loading; `reload` always fetches;
 * `set` replaces the data, such as with what a save returned.
 */
export default function createResource<T>(
  loader: () => Promise<T>
): Resource<T> {
  let state: ResourceState<T> = {
    data: undefined,
    error: null,
    loading: false,
  }
  let pending: Promise<void> | null = null
  const listeners = new Set<() => void>()

  const update = (next: Partial<ResourceState<T>>) => {
    state = { ...state, ...next }
    for (const listener of listeners) listener()
  }

  const reload = () => {
    pending ??= (async () => {
      update({ loading: true, error: null })
      try {
        update({ data: await loader(), loading: false })
      } catch (error) {
        update({ error: errorMessage(error), loading: false })
      } finally {
        pending = null
      }
    })()
    return pending
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    load: () =>
      state.data !== undefined ? Promise.resolve() : (pending ?? reload()),
    reload,
    set: (data) => update({ data, error: null }),
  }
}
