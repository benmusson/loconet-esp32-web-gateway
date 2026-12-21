/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import routePath, {
  samePath,
} from '../../../../../src/features/shell/utils/routePath'

describe('routePath', () => {
  it('keeps a known page and the parts after it', () => {
    expect(routePath(['settings', 'places', '2'])).toEqual([
      'settings',
      'places',
      '2',
    ])
    expect(routePath(['season'])).toEqual(['season'])
  })
  it('goes home for an empty, unknown or home path', () => {
    expect(routePath([])).toEqual(['home'])
    expect(routePath(['nowhere', 'else'])).toEqual(['home'])
    expect(routePath(['home', 'extra'])).toEqual(['home'])
  })
})

describe('samePath', () => {
  it('compares every part', () => {
    expect(samePath(['settings', 'places'], ['settings', 'places'])).toBe(true)
    expect(samePath(['settings'], ['settings', 'places'])).toBe(false)
    expect(samePath(['settings', '1'], ['settings', '2'])).toBe(false)
  })
})
