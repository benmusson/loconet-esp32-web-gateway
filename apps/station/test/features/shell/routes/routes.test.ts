/* SPDX-License-Identifier: GPL-3.0-or-later */
import { matchRoutes } from 'react-router'
import { describe, expect, it } from 'vitest'

import { pageIds } from '../../../../src/features/shell/components/App/pages'
import { routes } from '../../../../src/features/shell/routes'
import pagePath from '../../../../src/features/shell/utils/pagePath'

function matched(path: string) {
  return matchRoutes(routes, path)?.map(({ route }) => route.id ?? route.path)
}

describe('routes', () => {
  it('has a route at the path of every page', () => {
    for (const id of pageIds) {
      expect(matched(pagePath(id))).toEqual(['app', id])
    }
  })
  it('sends unknown paths to a redirect', () => {
    expect(matched('/season')).toEqual(['app', '*'])
  })
})
