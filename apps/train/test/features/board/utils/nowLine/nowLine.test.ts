/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import nowLine from '../../../../../src/features/board/utils/nowLine'
import { trip } from '../../../../trip'

const config = trainConfig()
const receivedAt = new Date(2026, 11, 24, 18, 30).getTime()

describe('nowLine', () => {
  it('describes the trip with its estimated arrival', () => {
    expect(
      nowLine(
        trip({
          pace: 'leisurely',
          from: 4,
          to: 2,
          direction: 'forward',
          arrives_in_ms: 12 * 60_000,
        }),
        config,
        receivedAt,
        'en-US'
      )
    ).toBe(
      'Now: leisurely to Eastgate, the long way round · arrives about 6:42 pm'
    )
  })
  it('leaves out the arrival until it is timed', () => {
    expect(nowLine(trip(), config, receivedAt)).toBe('Now: on to Westbury')
  })
})
