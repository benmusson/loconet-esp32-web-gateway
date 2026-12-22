/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import zonesFromSpots from '../../../../../src/features/setup/utils/zonesFromSpots'

const existing = trainConfig().zones

describe('zonesFromSpots', () => {
  it('keeps the zones of spots it already knew', () => {
    expect(zonesFromSpots([2, 1], existing)).toEqual([existing[1], existing[0]])
  })
  it('names new spots plainly with the usual timings', () => {
    expect(zonesFromSpots([40], existing)).toEqual([
      {
        name: 'Place 1',
        sensor: 40,
        station: false,
        approach_speed: 15,
        stop_delay_s: 2,
        timeout_s: 30,
      },
    ])
  })
  it('keeps at most as many as the gateway takes', () => {
    const spots = Array.from({ length: 20 }, (_, index) => index + 11)
    expect(zonesFromSpots(spots, existing)).toHaveLength(16)
  })
})
