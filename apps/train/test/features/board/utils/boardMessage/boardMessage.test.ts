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
  it('says when the schedule starts the train', () => {
    expect(
      boardMessage(
        train({
          schedule: {
            enabled: true,
            active: false,
            starts: { day: 'friday', time: '17:00' },
            stops: null,
          },
          time: '10:00',
        }),
        config,
        'en-GB'
      )
    ).toBe('Starts at 17:00')
  })
  it('says the train is not running', () => {
    expect(boardMessage(train(), config)).toBe('No train running')
  })
})
