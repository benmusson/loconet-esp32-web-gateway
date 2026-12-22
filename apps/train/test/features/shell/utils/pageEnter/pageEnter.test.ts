/* SPDX-License-Identifier: GPL-3.0-or-later */
import { matchRoutes } from 'react-router'
import { describe, expect, it } from 'vitest'

import { routes } from '../../../../../src/features/shell/routes'
import pageEnter from '../../../../../src/features/shell/utils/pageEnter'

const enters = (path: string, depth: number) =>
  pageEnter(
    (matchRoutes(routes, path) ?? []).map(({ route }) => ({
      handle: route.handle,
    })),
    depth
  )

describe('pageEnter', () => {
  it('raises the settings and the setup as sheets and pushes driving', () => {
    expect(enters('/settings', 1)).toBe('sheet')
    expect(enters('/setup', 1)).toBe('sheet')
    expect(enters('/drive', 1)).toBe('push')
  })
  it('pushes every page inside the settings', () => {
    expect(enters('/settings/village/arrange', 2)).toBe('push')
    expect(enters('/settings/village/4', 2)).toBe('push')
  })
})
