/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import settingsPath from '../../../../../src/features/settings/utils/settingsPath'

describe('settingsPath', () => {
  it('links to the settings and their details', () => {
    expect(settingsPath()).toBe('/settings')
    expect(settingsPath('places', 2)).toBe('/settings/places/2')
  })
})
