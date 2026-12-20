import { describe, expect, it } from 'vitest'
import defineRoutes from '../../src/defineRoutes'

describe('defineRoutes', () => {
  it('returns the routes unchanged', () => {
    const routes = [
      {
        method: 'get',
        path: '/api/status',
        operationId: 'getStatus',
        tag: 'status',
        summary: 'Status',
        responses: { 200: { description: 'Status' } },
      },
    ] as const
    expect(defineRoutes(routes)).toBe(routes)
  })
})
