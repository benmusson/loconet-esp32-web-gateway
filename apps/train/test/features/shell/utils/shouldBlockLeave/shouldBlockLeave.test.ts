/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import shouldBlockLeave from '../../../../../src/features/shell/utils/shouldBlockLeave'

describe('shouldBlockLeave', () => {
  it('asks before leaving settings with unsaved changes', () => {
    expect(shouldBlockLeave('settings', 'home', true)).toBe(true)
    expect(shouldBlockLeave('settings', 'season', true)).toBe(true)
  })
  it('lets you go when everything is saved', () => {
    expect(shouldBlockLeave('settings', 'home', false)).toBe(false)
  })
  it('only guards the settings page', () => {
    expect(shouldBlockLeave('home', 'season', true)).toBe(false)
    expect(shouldBlockLeave('settings', 'settings', true)).toBe(false)
  })
})
