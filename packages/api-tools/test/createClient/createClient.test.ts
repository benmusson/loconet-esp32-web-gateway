/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import createClient from '../../src/createClient'
import type { ApiDefinition } from '../../src/types'

const operations = {
  getItem: { method: 'GET', path: '/api/items/{id}' },
  renameItem: { method: 'PUT', path: '/api/items/{id}' },
}

describe('createClient', () => {
  const calls: unknown[][] = []
  const client = createClient<ApiDefinition>(operations, async (...args) => {
    calls.push(args)
    return 'sent'
  }) as unknown as Record<string, (...args: unknown[]) => Promise<unknown>>

  it('fills path parameters in order', async () => {
    await client.getItem(12)
    expect(calls.at(-1)).toEqual(['GET', '/api/items/12', undefined])
  })
  it('sends the argument after the parameters as the body', async () => {
    await expect(client.renameItem('a b', { name: 'x' })).resolves.toBe('sent')
    expect(calls.at(-1)).toEqual(['PUT', '/api/items/a%20b', { name: 'x' }])
  })
})
