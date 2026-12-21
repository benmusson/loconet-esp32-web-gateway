/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import settingsHash from '../../../../../src/features/settings/utils/settingsHash'

describe('settingsHash', () => {
  it('links to the settings and their details', () => {
    expect(settingsHash()).toBe('#/settings')
    expect(settingsHash('places', 2)).toBe('#/settings/places/2')
  })
})
