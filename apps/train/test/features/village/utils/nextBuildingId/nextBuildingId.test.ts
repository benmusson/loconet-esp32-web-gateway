/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import nextBuildingId from '../../../../../src/features/village/utils/nextBuildingId'
import { building } from '../../building'

describe('nextBuildingId', () => {
  it('counts on from the highest id, so a removed building’s id is not reused at once', () => {
    expect(nextBuildingId([building(1), building(7)])).toBe(8)
    expect(nextBuildingId([])).toBe(1)
  })
  it('falls back to the lowest free id once the highest is taken', () => {
    expect(nextBuildingId([building(1), building(65535)])).toBe(2)
  })
})
