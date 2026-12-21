/* SPDX-License-Identifier: GPL-3.0-or-later */
import { packet } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import collapseRepeats from '../../../../../src/features/monitor/utils/collapseRepeats'
import type { LogEntry } from '../../../../../src/store'

function entry(
  id: number,
  bytes: string,
  transmit: LogEntry['transmit'] = null
) {
  return { id, time: id, packet: packet(id, bytes), seenOnBus: true, transmit }
}

describe('collapseRepeats', () => {
  it('folds runs of the same packet, keeping the newest', () => {
    const groups = collapseRepeats([
      entry(5, 'BB 05 00 41'),
      entry(4, 'BB 05 00 41'),
      entry(3, 'BB 05 00 41'),
      entry(2, 'B2 01 50 1C'),
      entry(1, 'BB 05 00 41'),
    ])
    expect(groups.map((group) => [group.entry.id, group.count])).toEqual([
      [5, 3],
      [2, 1],
      [1, 1],
    ])
  })
  it('keeps sent packets apart from the same bytes seen on the bus', () => {
    const groups = collapseRepeats([
      entry(2, 'A0 02 29 74', 'ok'),
      entry(1, 'A0 02 29 74'),
    ])
    expect(groups).toHaveLength(2)
  })
})
