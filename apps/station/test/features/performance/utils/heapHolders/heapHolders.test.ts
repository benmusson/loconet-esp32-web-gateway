/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import heapHolders from '../../../../../src/features/performance/utils/heapHolders'
import reading from '../../reading'

describe('heapHolders', () => {
  it('puts the gateway’s tags, the known stacks and the rest in order', () => {
    expect(heapHolders(reading())).toEqual([
      { name: 'ESP-IDF and system', current: 160_000 - 5_000 - 10_240 },
      { name: 'task stacks', current: 10_240 },
      { name: 'lights', current: 5_000, peak: 9_000 },
      { name: 'village', current: 0, peak: 20_000 },
    ])
  })

  it('never lets the rest go below nothing', () => {
    const rows = heapHolders(
      reading({ heap: [], holders: [{ tag: 'http', current: 1, peak: 1 }] })
    )
    expect(rows.find((row) => row.name === 'ESP-IDF and system')?.current).toBe(
      0
    )
  })
})
