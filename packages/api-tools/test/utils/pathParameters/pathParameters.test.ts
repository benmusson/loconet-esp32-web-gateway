/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import pathParameters from '../../../src/utils/pathParameters'

describe('pathParameters', () => {
  it('lists the parameters in order', () => {
    expect(pathParameters('/api/{a}/x/{b}')).toEqual(['a', 'b'])
  })
  it('finds none in a plain path', () => {
    expect(pathParameters('/api/status')).toEqual([])
  })
})
