/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import resolveTheme from '../../../src/utils/resolveTheme'

describe('resolveTheme', () => {
  it('follows the system when no theme is picked', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
  })
  it('keeps a picked theme whatever the system prefers', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })
})

describe('resolveTheme with extra themes', () => {
  it('keeps an app theme whatever the system prefers', () => {
    expect(resolveTheme<'festive'>('festive', false)).toBe('festive')
  })
})
