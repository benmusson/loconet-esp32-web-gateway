/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import toCModel from '../../../src/toCModel'
import cRouteWrappers, {
  HEAP_BODY_LIMIT,
  isWrapped,
  wrapperName,
} from '../../../src/utils/cRouteWrapper'
import { testApi } from '../../testApi'

describe('cRouteWrapper', () => {
  const [getItem, createItem, events] = toCModel(testApi()).routes

  it('wraps routes with parameters or a body', () => {
    expect([getItem, createItem, events].map(isWrapped)).toEqual([
      true,
      true,
      false,
    ])
    expect(wrapperName(getItem)).toBe('api_route_get_item')
  })
  it('defines body limits and reject helpers only when used', () => {
    expect(cRouteWrappers([events])).toEqual([])
    const lines = cRouteWrappers([getItem])
    expect(lines.join('\n')).toContain('api_route_reject(')
    expect(lines.join('\n')).not.toContain('api_route_reject_body(')
  })
  it('decodes a long body on the heap and frees it after the handler', () => {
    const text = cRouteWrappers([
      { ...createItem, bodyLimit: HEAP_BODY_LIMIT + 1 },
    ]).join('\n')
    expect(text).toContain('*const body = perf_malloc(PERF_TAG_HTTP, sizeof(')
    expect(text).toContain('perf_free(body);\n    return result;')
    expect(cRouteWrappers([createItem]).join('\n')).not.toContain('malloc')
  })
})
