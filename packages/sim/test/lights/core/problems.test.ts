/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import { lightsConfigProblem } from '../../../src/lights/core/index.ts'
import { BOARD, config, house } from '../houses.ts'

describe('lightsConfigProblem', () => {
  it('accepts houses side by side', () => {
    expect(
      lightsConfigProblem(config([house('A', 7), house('B', 0)]), BOARD)
    ).toBeNull()
  })

  it('needs an address while enabled', () => {
    const empty = { wled: { enabled: true, address: '' }, houses: [] }
    expect(lightsConfigProblem(empty, null)).toBe('Enter the board’s address')
    expect(
      lightsConfigProblem(
        { ...empty, wled: { enabled: false, address: '' } },
        null
      )
    ).toBeNull()
  })

  it('refuses houses that share LEDs', () => {
    expect(
      lightsConfigProblem(config([house('A', 0), house('B', 6)]), null)
    ).toBe('Two houses share LEDs')
  })

  it('checks the board’s LEDs and segments once it is known', () => {
    const late = config([house('A', 220)])
    expect(lightsConfigProblem(late, null)).toBeNull()
    expect(lightsConfigProblem(late, BOARD)).toBe(
      "A house goes past the board's last LED"
    )
    const three = config([house('A', 0), house('B', 7), house('C', 14)])
    expect(lightsConfigProblem(three, { ...BOARD, segment_limit: 2 })).toBe(
      'More houses than the board has segments'
    )
  })
})
