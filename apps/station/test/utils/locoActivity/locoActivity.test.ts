/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { packet } from '../../../../common/test/fixtures'
import type { LogEntry } from '../../../src/store'
import locoActivity from '../../../src/utils/locoActivity'

function entry(id: number, slot?: number): LogEntry {
  const fields = slot === undefined ? {} : { slot, speed: 10 }
  return {
    id,
    time: id,
    packet: { ...packet(id), fields },
    seenOnBus: true,
    transmit: null,
  }
}

describe('locoActivity', () => {
  it('keeps packets about the followed slots, newest first', () => {
    const log = [entry(1, 3), entry(2), entry(3, 5), entry(4, 3)]
    expect(locoActivity(log, new Set([3]), 5).map((item) => item.id)).toEqual([
      4, 1,
    ])
  })
  it('stops at the limit', () => {
    const log = [entry(1, 3), entry(2, 3), entry(3, 3)]
    expect(locoActivity(log, new Set([3]), 2)).toHaveLength(2)
  })
})
