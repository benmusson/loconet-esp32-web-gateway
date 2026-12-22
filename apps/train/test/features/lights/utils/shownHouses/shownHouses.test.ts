/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import shownHouses from '../../../../../src/features/lights/utils/shownHouses'

describe('shownHouses', () => {
  it('shows what the gateway reports, and on for a house it has not reported', () => {
    expect(shownHouses(3, [{ on: false }, { on: true }], [])).toEqual([
      false,
      true,
      true,
    ])
  })
  it('shows the latest change still on its way', () => {
    const pending = [
      { house: 1, on: true },
      { house: 1, on: false },
    ]
    expect(shownHouses(2, [{ on: true }, { on: true }], pending)).toEqual([
      false,
      true,
    ])
  })
})
