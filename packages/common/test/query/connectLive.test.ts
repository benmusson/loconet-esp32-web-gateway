/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LiveSocketOptions } from '@loconet-web-gateway/ui'
import { QueryClient } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import connectLive from '../../src/query/connectLive'
import { trainSettingsQuery } from '../../src/query/gatewayQueries'
import { snapshot, trainConfig } from '../fixtures'

const sockets = vi.hoisted(() => [] as LiveSocketOptions[])

vi.mock('@loconet-web-gateway/ui', async (original) => ({
  ...(await original<object>()),
  liveSocket: (options: LiveSocketOptions) => {
    sockets.push(options)
    return () => {}
  },
}))

describe('connectLive', () => {
  beforeEach(() => {
    sockets.length = 0
    vi.stubGlobal('location', { protocol: 'http:', host: 'gateway.local' })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('hands each message and connection change to dispatch', () => {
    const dispatch = vi.fn()
    connectLive({ client: new QueryClient(), dispatch })
    const [socket] = sockets
    expect(socket.url).toBe('ws://gateway.local/api/events')
    socket.onStateChange('open')
    socket.onMessage(JSON.stringify(snapshot()))
    socket.onMessage('not json')
    expect(dispatch).toHaveBeenCalledTimes(2)
    expect(dispatch.mock.calls[0][0]).toEqual({
      type: 'connection',
      state: 'open',
    })
    expect(dispatch.mock.calls[1][0]).toMatchObject({
      type: 'message',
      message: { type: 'snapshot' },
    })
  })

  it('marks the fetched queries stale on every snapshot after the first', () => {
    const client = new QueryClient()
    client.setQueryData(trainSettingsQuery.queryKey, {
      saved: true,
      config: trainConfig(),
    })
    client.setQueryData(['live'], { snapshots: 0 })
    connectLive({ client, dispatch: () => {} })
    const [socket] = sockets
    const stale = () =>
      client.getQueryCache().find({ queryKey: trainSettingsQuery.queryKey })
        ?.state.isInvalidated
    socket.onMessage(JSON.stringify(snapshot()))
    expect(stale()).toBe(false)
    socket.onMessage(JSON.stringify(snapshot()))
    expect(stale()).toBe(true)
    expect(
      client.getQueryCache().find({ queryKey: ['live'] })?.state.isInvalidated
    ).toBe(false)
  })
})
