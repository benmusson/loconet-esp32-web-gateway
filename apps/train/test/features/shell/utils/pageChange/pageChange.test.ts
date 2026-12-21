/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import pageChange from '../../../../../src/features/shell/utils/pageChange'

describe('pageChange', () => {
  it('goes forward into a deeper page', () => {
    expect(pageChange('/', '/settings', false)).toEqual({
      back: false,
      reduced: false,
    })
    expect(pageChange('/settings', '/settings/places/2', true)).toEqual({
      back: false,
      reduced: true,
    })
  })
  it('goes back to a shallower page', () => {
    expect(pageChange('/settings/timetable', '/settings', false).back).toBe(
      true
    )
    expect(pageChange('/settings', '/', false).back).toBe(true)
  })
})
