/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import webSocketUrl from '../../../src/utils/webSocketUrl'

describe('webSocketUrl', () => {
  it('uses ws for http pages', () => {
    expect(
      webSocketUrl('/api/events', { protocol: 'http:', host: 'gw.local' })
    ).toBe('ws://gw.local/api/events')
  })
  it('uses wss for https pages and keeps the port', () => {
    expect(
      webSocketUrl('/api/events', { protocol: 'https:', host: 'gw:8443' })
    ).toBe('wss://gw:8443/api/events')
  })
})
