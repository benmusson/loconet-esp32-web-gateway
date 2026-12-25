/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import toCModel from '../../../src/toCModel'
import cRouteWrappers, {
  isWrapped,
  SCRATCH_BODY_LIMIT,
  wrapperName,
} from '../../../src/utils/cRouteWrapper'
import { testApi } from '../../testApi'

describe('cRouteWrapper', () => {
  const model = toCModel(testApi())
  const [getItem, createItem, events] = model.routes

  it('wraps routes with parameters or a body', () => {
    expect([getItem, createItem, events].map(isWrapped)).toEqual([
      true,
      true,
      false,
    ])
    expect(wrapperName(getItem)).toBe('api_route_get_item')
  })
  it('replies 400 with the problem through api_reply_error', () => {
    expect(cRouteWrappers([events], model.errors)).toEqual([])
    const lines = cRouteWrappers([getItem], model.errors).join('\n')
    expect(lines).toContain(
      'return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);'
    )
  })
  it('decodes a long body into the scratch area, never the heap', () => {
    const text = cRouteWrappers(
      [{ ...createItem, bodyLimit: SCRATCH_BODY_LIMIT + 1 }],
      model.errors
    ).join('\n')
    expect(text).toContain(
      'ApiItem *const body = web_server_scratch(sizeof(ApiItem));'
    )
    expect(text).toContain(
      '_Static_assert(sizeof(ApiItem) <= WEB_SERVER_SCRATCH_SIZE, "ApiItem must fit the scratch area");'
    )
    expect(text).toContain('return api_create_item(req, body);')
    expect(text).not.toContain('perf_')
    expect(text).toContain(
      'if (!body) return api_reply_error(req, API_ERROR_CODE_INTERNAL, "Out of memory");'
    )
    expect(cRouteWrappers([createItem], model.errors).join('\n')).not.toContain(
      'scratch'
    )
  })
})
