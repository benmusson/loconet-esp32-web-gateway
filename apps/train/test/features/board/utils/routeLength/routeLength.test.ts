/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import routeLength from '../../../../../src/features/board/utils/routeLength'

describe('routeLength', () => {
  it('counts zones going forward', () => {
    expect(routeLength(2, 4, 'forward', 8)).toBe(2)
    expect(routeLength(4, 2, 'forward', 8)).toBe(6)
  })
  it('counts zones in reverse', () => {
    expect(routeLength(2, 4, 'reverse', 8)).toBe(6)
    expect(routeLength(4, 2, 'reverse', 8)).toBe(2)
  })
  it('is zero for the same zone', () => {
    expect(routeLength(3, 3, 'forward', 8)).toBe(0)
  })
})
