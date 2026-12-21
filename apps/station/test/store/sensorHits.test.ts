/* SPDX-License-Identifier: GPL-3.0-or-later */
import { snapshot } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import {
  hitsAfterSensor,
  hitsAfterSnapshot,
  SENSOR_HIT_LIMIT,
} from '../../src/store/sensorHits'

describe('hitsAfterSensor', () => {
  it('adds a sensor turning on', () => {
    const hits = hitsAfterSensor([], {
      address: 3,
      source: 'aux',
      state: 'on',
      updated_ms: 500,
    })
    expect(hits).toEqual([{ address: 3, at: 500 }])
  })
  it('ignores a sensor turning off and a repeated report', () => {
    const hits = [{ address: 3, at: 500 }]
    const off = { address: 3, source: 'aux', state: 'off', updated_ms: 900 }
    const same = { address: 3, source: 'aux', state: 'on', updated_ms: 500 }
    expect(hitsAfterSensor(hits, off as never)).toBe(hits)
    expect(hitsAfterSensor(hits, same as never)).toBe(hits)
  })
  it(`keeps the last ${SENSOR_HIT_LIMIT} hits`, () => {
    const hits = Array.from({ length: SENSOR_HIT_LIMIT }, (_, at) => ({
      address: 1,
      at,
    }))
    const next = hitsAfterSensor(hits, {
      address: 2,
      source: 'aux',
      state: 'on',
      updated_ms: 9_999,
    })
    expect(next).toHaveLength(SENSOR_HIT_LIMIT)
    expect(next.at(-1)).toEqual({ address: 2, at: 9_999 })
  })
})

describe('hitsAfterSnapshot', () => {
  const on = { address: 4, source: 'aux' as const, state: 'on' as const }

  it('adds sensors the snapshot reports on', () => {
    const hits = hitsAfterSnapshot(
      [{ address: 1, at: 100 }],
      snapshot({ sensors: [{ ...on, updated_ms: 300 }] })
    )
    expect(hits).toEqual([
      { address: 1, at: 100 },
      { address: 4, at: 300 },
    ])
  })
  it('starts again when the gateway has restarted', () => {
    const hits = hitsAfterSnapshot(
      [{ address: 1, at: 50_000 }],
      snapshot({ ts: 2_000, sensors: [{ ...on, updated_ms: 1_000 }] })
    )
    expect(hits).toEqual([{ address: 4, at: 1_000 }])
  })
})
