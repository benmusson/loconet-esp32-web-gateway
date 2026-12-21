/* SPDX-License-Identifier: GPL-3.0-or-later */
import { slot } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import countLayout from '../../../../../src/features/layout/utils/countLayout'

describe('countLayout', () => {
  it('counts thrown switches, sensors on and slots in use', () => {
    const counts = countLayout(
      {
        1: { address: 1, direction: 'thrown', updated_ms: 0 },
        2: { address: 2, direction: 'closed', updated_ms: 0 },
      },
      { 7: { address: 7, source: 'aux', state: 'on', updated_ms: 0 } },
      {
        5: slot(),
        6: slot({
          slot: 6,
          status: { ...slot().status, activity: 'idle' },
        }),
        7: slot({
          slot: 7,
          status: { ...slot().status, activity: 'free' },
        }),
      }
    )
    expect(counts).toEqual({
      switches: 2,
      thrown: 1,
      sensors: 1,
      sensorsOn: 1,
      slotsSeen: 2,
      slotsInUse: 1,
    })
  })
})
