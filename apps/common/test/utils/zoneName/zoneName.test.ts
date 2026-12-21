/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import zoneName from '../../../src/utils/zoneName'

const zones = [{ name: 'Church' }, { name: 'Eastgate' }]

describe('zoneName', () => {
  it('names zones counted from 1', () => {
    expect(zoneName(zones, 1)).toBe('Church')
    expect(zoneName(zones, 2)).toBe('Eastgate')
  })
  it('numbers a zone without settings', () => {
    expect(zoneName([], 3)).toBe('Zone 3')
  })
  it('uses the fallback for no zone', () => {
    expect(zoneName(zones, null)).toBe('Unknown')
    expect(zoneName(zones, null, '—')).toBe('—')
  })
})
