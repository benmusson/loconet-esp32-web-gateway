/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import timeZoneForIana, { TIME_ZONES } from '../../../src/utils/timeZoneForIana'

describe('timeZoneForIana', () => {
  it('maps browser zones to POSIX strings', () => {
    expect(timeZoneForIana('America/Chicago')).toBe('CST6CDT,M3.2.0,M11.1.0')
    expect(timeZoneForIana('Europe/Amsterdam')).toBe(
      'CET-1CEST,M3.5.0,M10.5.0/3'
    )
    expect(timeZoneForIana('Australia/Sydney')).toBe(
      'AEST-10AEDT,M10.1.0,M4.1.0/3'
    )
  })
  it('falls back to UTC for zones not in the list', () => {
    expect(timeZoneForIana('Antarctica/Troll')).toBe('UTC0')
  })
  it('lists each POSIX string once', () => {
    const strings = TIME_ZONES.map((option) => option.posix)
    expect(new Set(strings).size).toBe(strings.length)
  })
  it('lists each IANA zone once', () => {
    const zones = TIME_ZONES.flatMap((option) => option.ianaZones)
    expect(new Set(zones).size).toBe(zones.length)
  })
})
