/* SPDX-License-Identifier: GPL-3.0-or-later */
import { packet } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import busRate from '../../../../../src/features/monitor/utils/busRate'
import type { LogEntry } from '../../../../../src/store'

function entry(time: number): LogEntry {
  return {
    id: time,
    time,
    packet: packet(time),
    seenOnBus: true,
    transmit: null,
  }
}

describe('busRate', () => {
  it('counts packets per second over the last ten seconds', () => {
    const log = [entry(1_000), entry(15_000), entry(18_000), entry(20_000)]
    expect(busRate(log, 20_000)).toBe(0.3)
  })
  it('is zero for a quiet bus', () => {
    expect(busRate([], 20_000)).toBe(0)
  })
})
