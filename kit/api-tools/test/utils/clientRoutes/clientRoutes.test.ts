/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import clientRoutes from '../../../src/utils/clientRoutes'
import { testApi } from '../../testApi'

describe('clientRoutes', () => {
  it('leaves out WebSockets and raw uploads', () => {
    const api = testApi()
    api.routes[1].bodyContentType = 'application/octet-stream'
    expect(clientRoutes(api).map((route) => route.operationId)).toEqual([
      'getItem',
    ])
  })
})
