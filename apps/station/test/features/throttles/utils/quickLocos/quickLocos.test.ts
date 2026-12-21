/* SPDX-License-Identifier: GPL-3.0-or-later */
import { slot, throttle } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import quickLocos from '../../../../../src/features/throttles/utils/quickLocos'

describe('quickLocos', () => {
  it('offers recent locos, then the train, then slots, each once', () => {
    const locos = quickLocos([7, 2], 2, { 5: slot({ address: 44 }) }, {})
    expect(locos).toEqual([
      { address: 7, note: 'Recent' },
      { address: 2, note: 'Recent' },
      { address: 44, note: 'Slot 5' },
    ])
  })
  it('leaves out locos this gateway already drives', () => {
    const locos = quickLocos([3], 2, {}, { 3: throttle({ address: 3 }) })
    expect(locos).toEqual([{ address: 2, note: 'Christmas Train' }])
  })
})
