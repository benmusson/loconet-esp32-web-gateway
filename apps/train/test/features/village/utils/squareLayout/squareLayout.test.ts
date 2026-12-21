/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import squareLayout from '../../../../../src/features/village/utils/squareLayout'
import {
  LANDSCAPE,
  PORTRAIT,
} from '../../../../../src/features/village/utils/trackPoint'

describe('squareLayout', () => {
  it('centres the square inside the loop', () => {
    expect(squareLayout(LANDSCAPE).origin).toEqual({ x: 357, y: 154 })
    expect(squareLayout(PORTRAIT).origin).toEqual({ x: 170, y: 254 })
  })
  it('puts the pond below the tree on a tall track and beside it on a wide one', () => {
    expect(squareLayout(PORTRAIT).rink).toEqual({ x: 0, y: 62 })
    expect(squareLayout(LANDSCAPE).rink).toEqual({ x: -66, y: 8 })
  })
})
