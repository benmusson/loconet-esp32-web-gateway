/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import gatewayNow from '../../../src/utils/gatewayNow'

describe('gatewayNow', () => {
  it('is unknown before the first snapshot', () => {
    expect(gatewayNow(null, 5_000)).toBeNull()
  })
  it('subtracts the clock offset from the browser time', () => {
    expect(gatewayNow(1_000, 5_000)).toBe(4_000)
  })
})
