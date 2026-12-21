/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import { localMinute } from '../../src/train/timeZone.ts'

const at = (iso: string) => new Date(iso)
const minute = (hours: number, minutes = 0) => hours * 60 + minutes

describe('localMinute', () => {
  it('reads UTC', () => {
    expect(localMinute('UTC0', at('2026-12-20T09:30:00Z'))).toBe(minute(9, 30))
  })

  it('follows US daylight saving time', () => {
    const zone = 'EST5EDT,M3.2.0,M11.1.0'
    expect(localMinute(zone, at('2026-12-20T22:00:00Z'))).toBe(minute(17))
    expect(localMinute(zone, at('2026-07-01T22:00:00Z'))).toBe(minute(18))
    expect(localMinute(zone, at('2026-03-08T06:59:00Z'))).toBe(minute(1, 59))
    expect(localMinute(zone, at('2026-03-08T07:00:00Z'))).toBe(minute(3))
    expect(localMinute(zone, at('2026-11-01T05:59:00Z'))).toBe(minute(1, 59))
    expect(localMinute(zone, at('2026-11-01T06:00:00Z'))).toBe(minute(1))
  })

  it('follows European summer time', () => {
    const zone = 'CET-1CEST,M3.5.0,M10.5.0/3'
    expect(localMinute(zone, at('2026-12-20T16:00:00Z'))).toBe(minute(17))
    expect(localMinute(zone, at('2026-03-29T00:59:00Z'))).toBe(minute(1, 59))
    expect(localMinute(zone, at('2026-03-29T01:00:00Z'))).toBe(minute(3))
    expect(localMinute(zone, at('2026-10-25T00:59:00Z'))).toBe(minute(2, 59))
    expect(localMinute(zone, at('2026-10-25T01:00:00Z'))).toBe(minute(2))
  })

  it('keeps standard time for rules it does not read', () => {
    expect(localMinute('IST-5:30', at('2026-12-20T00:00:00Z'))).toBe(
      minute(5, 30)
    )
    expect(localMinute('NZST-12NZDT,J1,J60', at('2026-12-20T00:00:00Z'))).toBe(
      minute(12)
    )
  })
})
