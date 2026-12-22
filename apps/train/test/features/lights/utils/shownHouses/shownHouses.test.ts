/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import shownHouses from '../../../../../src/features/lights/utils/shownHouses'

describe('shownHouses', () => {
  it('shows what the gateway reports by building, and on for one it has not reported', () => {
    const reported = [
      { building: 7, on: false },
      { building: 2, on: true },
    ]
    expect(shownHouses([2, 7, 9], reported, [])).toEqual([true, false, true])
  })
  it('shows the latest change still on its way', () => {
    const pending = [
      { building: 4, on: true },
      { building: 4, on: false },
    ]
    const reported = [
      { building: 4, on: true },
      { building: 5, on: true },
    ]
    expect(shownHouses([4, 5], reported, pending)).toEqual([false, true])
  })
})
