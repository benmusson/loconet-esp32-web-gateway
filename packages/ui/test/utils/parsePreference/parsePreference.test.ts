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
