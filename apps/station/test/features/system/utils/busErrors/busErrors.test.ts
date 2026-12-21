/* SPDX-License-Identifier: GPL-3.0-or-later */
import { status } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import busErrors from '../../../../../src/features/system/utils/busErrors'

describe('busErrors', () => {
  it('adds bad checksums, dropped packets and collisions', () => {
    const { loconet } = status()
    expect(
      busErrors({
        ...loconet,
        bad_checksums: 1,
        dropped_packets: 2,
        collisions: 3,
        busy_messages: 40,
      })
    ).toBe(6)
  })
})
