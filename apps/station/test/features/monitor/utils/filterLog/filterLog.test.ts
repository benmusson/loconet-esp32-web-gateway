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

import filterLog from '../../../../../src/features/monitor/utils/filterLog'

const log = [
  entry(1),
  entry(2, 'ok'),
  entry(3, 'bus_busy'),
  entry(4, null, 'A0 01'),
]

describe('filterLog', () => {
  it('returns entries newest first', () => {
    expect(filterLog(log, 'all', '', 10).map((item) => item.id)).toEqual([
      4, 3, 2, 1,
    ])
  })
  it('keeps only messages the gateway sent, or only failures', () => {
    expect(filterLog(log, 'gateway', '', 10).map((item) => item.id)).toEqual([
      3, 2,
    ])
    expect(filterLog(log, 'failed', '', 10).map((item) => item.id)).toEqual([3])
  })
  it('applies the filter text and the limit', () => {
    expect(filterLog(log, 'all', 'A0 01', 10).map((item) => item.id)).toEqual([
      4,
    ])
    expect(filterLog(log, 'all', '', 2).map((item) => item.id)).toEqual([4, 3])
  })
})

describe('filterLog by family', () => {
  it('keeps only the chosen message families', () => {
    const mixed = [
      { ...entry(1), packet: { ...entry(1).packet, opcode: 0xb2 } },
      entry(2),
    ]
    expect(
      filterLog(mixed, 'all', '', 10, new Set(['sensor'])).map(
        (item) => item.id
      )
    ).toEqual([1])
    expect(filterLog(mixed, 'all', '', 10, new Set())).toHaveLength(2)
  })
})
