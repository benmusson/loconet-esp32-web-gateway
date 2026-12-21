/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import shouldBlockLeave from '../../../../../src/features/shell/utils/shouldBlockLeave'

describe('shouldBlockLeave', () => {
  it('asks before leaving settings with unsaved changes', () => {
    expect(shouldBlockLeave('/settings', '/', true)).toBe(true)
    expect(shouldBlockLeave('/settings/places/2', '/setup', true)).toBe(true)
  })
  it('lets you go when everything is saved', () => {
    expect(shouldBlockLeave('/settings', '/', false)).toBe(false)
  })
  it('only guards the settings', () => {
    expect(shouldBlockLeave('/', '/setup', true)).toBe(false)
    expect(shouldBlockLeave('/settings', '/settings/timetable', true)).toBe(
      false
    )
  })
})
