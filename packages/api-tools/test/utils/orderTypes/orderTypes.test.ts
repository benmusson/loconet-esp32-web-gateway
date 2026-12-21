/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import orderTypes from '../../../src/utils/orderTypes'
import { color, point, shape } from '../../structs'

describe('orderTypes', () => {
  it('puts each type after the ones it uses', () => {
    expect(orderTypes([shape, point, color]).map((type) => type.id)).toEqual([
      'Color',
      'Point',
      'Shape',
    ])
  })
})
