/* SPDX-License-Identifier: GPL-3.0-or-later */
import { packet } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import type { LogEntry } from '../../../../../src/store'

function entry(
  id: number,
  transmit: LogEntry['transmit'] = null,
  bytes?: string
): LogEntry {
  return { id, time: id, packet: packet(id, bytes), seenOnBus: true, transmit }
}

import entryMatches from '../../../../../src/features/monitor/utils/entryMatches'

describe('entryMatches', () => {
  it('matches everything for an empty filter', () => {
    expect(entryMatches(entry(1), '  ')).toBe(true)
  })
  it('matches name, opcode, bytes and fields, ignoring case', () => {
    expect(entryMatches(entry(1), 'sw_req')).toBe(true)
    expect(entryMatches(entry(1), '0xb0')).toBe(true)
    expect(entryMatches(entry(1), '30 74')).toBe(true)
    expect(entryMatches(entry(1), 'address=12')).toBe(true)
  })
  it('rejects entries that do not match', () => {
    expect(entryMatches(entry(1), 'SENSOR')).toBe(false)
  })
})
