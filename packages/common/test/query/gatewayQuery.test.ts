/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import gatewayQuery, {
  GATEWAY_KEY,
  gatewayKey,
} from '../../src/query/gatewayQuery'

describe('gatewayQuery', () => {
  it('keys a read by its path under the gateway', () => {
    expect(gatewayKey('getTrainSettings')).toEqual([
      'gateway',
      'train',
      'settings',
    ])
    expect(gatewayKey('getVillage')).toEqual(['gateway', 'village'])
  })

  it('keeps every read under the key a reconnect marks stale', () => {
    expect(gatewayQuery('getTime').queryKey.slice(0, 1)).toEqual([
      ...GATEWAY_KEY,
    ])
  })
})
