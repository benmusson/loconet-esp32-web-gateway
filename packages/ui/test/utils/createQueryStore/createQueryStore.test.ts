/* SPDX-License-Identifier: GPL-3.0-or-later */
import { QueryClient } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'

import createQueryStore from '../../../src/utils/createQueryStore'

type Add = { add: number }

const add = (state: { total: number }, { add }: Add) =>
  add === 0 ? state : { total: state.total + add }

function memoryStorage(saved: Record<string, string> = {}) {
  return {
    saved,
    getItem: (key: string) => saved[key] ?? null,
    setItem: (key: string, value: string) => {
      saved[key] = value
    },
  }
}

const counter = (client = new QueryClient()) =>
  createQueryStore({
    client,
    key: 'counter',
    initial: { total: 0 },
    reduce: add,
  })

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('createQueryStore', () => {
  it('starts from its initial state and changes by its reducer', () => {
    const store = counter()
    store.dispatch({ add: 2 })
    store.dispatch({ add: 3 })
    expect(store.state()).toEqual({ total: 5 })
  })

  it('keeps its state in the query cache', () => {
    const client = new QueryClient()
    const store = counter(client)
    store.dispatch({ add: 4 })
    expect(client.getQueryData(store.query.queryKey)).toEqual({ total: 4 })
  })

  it('tells a watcher about each change', () => {
    const store = counter()
    const seen: number[] = []
    const stop = store.watch((state) => seen.push(state.total))
    store.dispatch({ add: 1 })
    stop()
    store.dispatch({ add: 1 })
    expect(seen).toContain(1)
    expect(seen).not.toContain(2)
  })

  it('starts from what the browser kept and keeps each change', () => {
    const storage = memoryStorage({ kept: '7' })
    vi.stubGlobal('localStorage', storage)
    const store = createQueryStore({
      client: new QueryClient(),
      key: 'kept',
      initial: { total: 0 },
      reduce: add,
      stored: {
        storage: 'localStorage',
        key: 'kept',
        read: (text, initial) => (text ? { total: Number(text) } : initial),
        write: (state) => state.total,
      },
    })
    expect(store.state()).toEqual({ total: 7 })
    store.dispatch({ add: 1 })
    expect(storage.saved.kept).toBe('8')
  })

  it('starts afresh when the browser refuses storage', () => {
    vi.stubGlobal('sessionStorage', {
      getItem: () => {
        throw new Error('refused')
      },
      setItem: () => {
        throw new Error('refused')
      },
    })
    const store = createQueryStore({
      client: new QueryClient(),
      key: 'refused',
      initial: { total: 0 },
      reduce: add,
      stored: {
        storage: 'sessionStorage',
        key: 'refused',
        read: (_text, initial) => initial,
        write: (state) => state,
      },
    })
    store.dispatch({ add: 1 })
    expect(store.state()).toEqual({ total: 1 })
  })
})
