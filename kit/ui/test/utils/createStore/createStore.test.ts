/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import createStore from '../../../src/utils/createStore'

type Action = { type: 'add'; amount: number } | { type: 'nothing' }

const reducer = (state: { count: number }, action: Action) =>
  action.type === 'add' ? { count: state.count + action.amount } : state

describe('createStore', () => {
  it('applies actions with the reducer', () => {
    const store = createStore(reducer, { count: 0 })
    store.dispatch({ type: 'add', amount: 2 })
    expect(store.getState()).toEqual({ count: 2 })
  })
  it('tells listeners about changes only', () => {
    const store = createStore(reducer, { count: 0 })
    let calls = 0
    store.subscribe(() => calls++)
    store.dispatch({ type: 'nothing' })
    store.dispatch({ type: 'add', amount: 1 })
    expect(calls).toBe(1)
  })
  it('stops telling a listener that unsubscribed', () => {
    const store = createStore(reducer, { count: 0 })
    let calls = 0
    const unsubscribe = store.subscribe(() => calls++)
    unsubscribe()
    store.dispatch({ type: 'add', amount: 1 })
    expect(calls).toBe(0)
  })
})
