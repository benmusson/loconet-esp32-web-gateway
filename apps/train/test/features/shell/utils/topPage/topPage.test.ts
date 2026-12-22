/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import topPage from '../../../../../src/features/shell/utils/topPage'

describe('topPage', () => {
  it('names the page a path belongs to', () => {
    expect(topPage('/')).toBe('home')
    expect(topPage('/settings')).toBe('settings')
    expect(topPage('/settings/places/2')).toBe('settings')
    expect(topPage('/setup')).toBe('setup')
    expect(topPage('/drive')).toBe('drive')
    expect(topPage('/settings/village/arrange')).toBe('settings')
  })
  it('falls back to home for a path it does not know', () => {
    expect(topPage('/season')).toBe('home')
  })
})
