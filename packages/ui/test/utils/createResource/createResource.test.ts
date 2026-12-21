/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import createResource from '../../../src/utils/createResource'

function countingLoader(values: string[]) {
  let calls = 0
  const loader = async () => {
    const value = values[calls++]
    if (value === 'fail') throw new Error('offline')
    return value
  }
  return { loader, calls: () => calls }
}

describe('createResource', () => {
  it('starts empty and idle', () => {
    const resource = createResource(async () => 1)
    expect(resource.getState()).toEqual({
      data: undefined,
      error: null,
      loading: false,
    })
  })
  it('loads once and keeps the data', async () => {
    const counting = countingLoader(['first', 'second'])
    const resource = createResource(counting.loader)
    await resource.load()
    await resource.load()
    expect(resource.getState().data).toBe('first')
    expect(counting.calls()).toBe(1)
  })
  it('shares one fetch between loads made while loading', async () => {
    const counting = countingLoader(['first'])
    const resource = createResource(counting.loader)
    await Promise.all([resource.load(), resource.load(), resource.reload()])
    expect(counting.calls()).toBe(1)
  })
  it('keeps the old data while reloading', async () => {
    const counting = countingLoader(['first', 'second'])
    const resource = createResource(counting.loader)
    await resource.load()
    const reloading = resource.reload()
    expect(resource.getState()).toMatchObject({ data: 'first', loading: true })
    await reloading
    expect(resource.getState()).toMatchObject({
      data: 'second',
      loading: false,
    })
  })
  it('reports errors and tries again on the next load', async () => {
    const counting = countingLoader(['fail', 'ok'])
    const resource = createResource(counting.loader)
    await resource.load()
    expect(resource.getState().error).toBe('offline')
    await resource.load()
    expect(resource.getState()).toMatchObject({ data: 'ok', error: null })
  })
  it('tells subscribers about changes', async () => {
    const resource = createResource(async () => 1)
    let calls = 0
    const unsubscribe = resource.subscribe(() => calls++)
    await resource.load()
    unsubscribe()
    await resource.reload()
    expect(calls).toBe(2)
  })
})

describe('createResource set', () => {
  it('replaces the data and clears the error', async () => {
    const resource = createResource(async (): Promise<string> => {
      throw new Error('offline')
    })
    await resource.load()
    resource.set('saved')
    expect(resource.getState()).toMatchObject({ data: 'saved', error: null })
  })
})
