/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import toCModel from '../../../src/toCModel'
import cRouteWrappers, {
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
})
