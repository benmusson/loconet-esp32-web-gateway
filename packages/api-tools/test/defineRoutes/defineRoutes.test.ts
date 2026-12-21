/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import defineRoutes from '../../src/defineRoutes'

describe('defineRoutes', () => {
  it('gives every route the tag and keeps the rest', () => {
    const route = {
      method: 'get',
      path: '/api/status',
      operationId: 'getStatus',
      summary: 'Status',
      responses: { 200: { description: 'Status' } },
    } as const
    const [tagged] = defineRoutes('status', [route])
    expect(tagged).toEqual({ ...route, tag: 'status' })
    const tag: 'status' = tagged.tag
    expect(tag).toBe('status')
  })
})
