/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import pagePath from '../../../../../src/features/shell/utils/pagePath'

describe('pagePath', () => {
  it('puts the overview at the root and each other page under it', () => {
    expect(pagePath('overview')).toBe('/')
    expect(pagePath('monitor')).toBe('/monitor')
  })
})
