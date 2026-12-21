/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import routeName from '../../../src/utils/routeName'
import { testApi } from '../../testApi'

describe('routeName', () => {
  it('names a route by its method and path', () => {
    expect(routeName(testApi().routes[0])).toBe('GET /api/items/{id}')
  })
})
