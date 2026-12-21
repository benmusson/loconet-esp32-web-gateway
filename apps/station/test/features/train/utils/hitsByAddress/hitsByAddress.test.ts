/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import hitsByAddress from '../../../../../src/features/train/utils/hitsByAddress'

describe('hitsByAddress', () => {
  it('groups hits by sensor, newest first, up to the limit', () => {
    const grouped = hitsByAddress(
      [
        { address: 1, at: 100 },
        { address: 2, at: 200 },
        { address: 1, at: 300 },
        { address: 1, at: 400 },
      ],
      2
    )
    expect(grouped.get(1)).toEqual([400, 300])
    expect(grouped.get(2)).toEqual([200])
    expect(grouped.get(3)).toBeUndefined()
  })
})
