/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import parsePreference from '../../../src/utils/parsePreference'

describe('parsePreference', () => {
  it('reads light and dark', () => {
    expect(parsePreference('light')).toBe('light')
    expect(parsePreference('dark')).toBe('dark')
  })
  it('treats missing and unknown values as system', () => {
    expect(parsePreference(null)).toBe('system')
    expect(parsePreference('blue')).toBe('system')
  })
})

describe('parsePreference with extra themes', () => {
  it('reads themes the app added', () => {
    expect(parsePreference('festive', ['festive'])).toBe('festive')
  })
  it('treats themes the app did not add as system', () => {
    expect(parsePreference('festive')).toBe('system')
  })
})

describe('parsePreference with a fallback', () => {
  it('uses the fallback when nothing valid is stored', () => {
    expect(parsePreference(null, ['festive'], 'festive')).toBe('festive')
  })
  it('prefers a stored theme over the fallback', () => {
    expect(parsePreference('dark', ['festive'], 'festive')).toBe('dark')
  })
})
