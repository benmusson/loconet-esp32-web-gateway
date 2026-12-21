/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import boardMessage from '../../../../../src/features/board/utils/boardMessage'

const config = trainConfig()

describe('boardMessage', () => {
  it('says where the train is boarding', () => {
    expect(boardMessage(train({ state: 'boarding', zone: 2 }), config)).toBe(
      'Now boarding at Eastgate'
    )
  })
  it('says the first train is getting ready', () => {
    expect(boardMessage(train({ state: 'locating' }), config)).toBe(
      'The first train is getting ready'
    )
  })
  it('says when the station opens', () => {
    expect(
      boardMessage(
        train({
          hours: {
            scheduled: true,
            open: false,
            opens: { day: 'friday', time: '17:00' },
            closes: null,
          },
          time: '10:00',
        }),
        config,
        'en-GB'
      )
    ).toBe('Opens 17:00')
  })
  it('says the train is not running', () => {
    expect(boardMessage(train(), config)).toBe('No train running')
  })
})
