/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import zoneLabel from '../../../src/utils/zoneLabel'

const utcNow = Date.parse('2026-12-20T09:38:22Z')
const tz = 'EST5EDT,M3.2.0,M11.1.0'

describe('zoneLabel', () => {
  it('names standard time from the TZ string', () => {
    expect(zoneLabel('2026-12-20T04:38:22', utcNow, tz)).toBe('EST')
  })
  it('names summer time one hour ahead', () => {
    expect(zoneLabel('2026-12-20T05:38:22', utcNow, tz)).toBe('EDT')
  })
  it('falls back to the offset from UTC', () => {
    expect(zoneLabel('2026-12-20T10:38:22', utcNow)).toBe('UTC+1')
    expect(zoneLabel('2026-12-20T04:08:22', utcNow, tz)).toBe('UTC−5:30')
  })
  it('gives nothing for an unreadable time', () => {
    expect(zoneLabel('soon', utcNow)).toBe('')
  })
})
