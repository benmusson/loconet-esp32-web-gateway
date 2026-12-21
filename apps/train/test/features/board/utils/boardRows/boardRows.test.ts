/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import boardRows from '../../../../../src/features/board/utils/boardRows'
import { trip } from '../../../../trip'

const config = trainConfig()
const receivedAt = new Date(2026, 11, 24, 18, 30).getTime()

describe('boardRows', () => {
  it('gives each departure its times, destination and kind', () => {
    const [row] = boardRows(
      [
        trip({
          pace: 'express',
          departs_in_ms: 60_000,
          arrives_in_ms: 180_000,
        }),
      ],
      config,
      receivedAt,
      'en-US'
    )
    expect(row).toMatchObject({
      departs: { digits: '6:31', half: 'pm' },
      to: 'Westbury',
      kind: 'Express',
      arrives: 'about 6:33 pm',
    })
  })
  it('leaves out times that are not estimated yet', () => {
    const [row] = boardRows([trip()], config, receivedAt)
    expect(row.departs).toBeNull()
    expect(row.arrives).toBeNull()
  })
})
