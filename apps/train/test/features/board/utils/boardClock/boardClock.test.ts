/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import boardClock from '../../../../../src/features/board/utils/boardClock'

const evening = new Date(2026, 11, 24, 18, 42)

describe('boardClock', () => {
  it('splits off am and pm', () => {
    expect(boardClock(evening, 'en-US')).toEqual({ digits: '6:42', half: 'pm' })
  })
  it('keeps a 24-hour clock whole', () => {
    expect(boardClock(evening, 'en-GB')).toEqual({
      digits: '18:42',
      half: null,
    })
  })
})
