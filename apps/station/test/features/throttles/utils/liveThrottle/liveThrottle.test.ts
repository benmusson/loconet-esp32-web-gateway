/* SPDX-License-Identifier: GPL-3.0-or-later */
import { throttle, train } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import liveThrottle from '../../../../../src/features/throttles/utils/liveThrottle'

describe('liveThrottle', () => {
  it('shows the train speed on the train loco while it runs', () => {
    const live = liveThrottle(
      throttle({ address: 2, speed: 0 }),
      { ...train(), state: 'running', speed: 40 },
      2
    )
    expect(live.speed).toBe(40)
  })
  it('leaves other locos and a stopped train alone', () => {
    const other = throttle({ address: 3, speed: 5 })
    expect(liveThrottle(other, { ...train(), speed: 40 }, 2)).toBe(other)
    const own = throttle({ address: 2, speed: 5 })
    expect(liveThrottle(own, train(), 2)).toBe(own)
  })
})
