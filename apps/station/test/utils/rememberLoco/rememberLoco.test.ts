/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import rememberLoco, {
  RECENT_LOCO_LIMIT,
} from '../../../src/utils/rememberLoco'

describe('rememberLoco', () => {
  it('puts the address first without repeating it', () => {
    expect(rememberLoco([3, 7, 12], 7)).toEqual([7, 3, 12])
  })
  it(`keeps at most ${RECENT_LOCO_LIMIT}`, () => {
    expect(rememberLoco([1, 2, 3, 4, 5, 6], 9)).toEqual([9, 1, 2, 3, 4, 5])
  })
})
