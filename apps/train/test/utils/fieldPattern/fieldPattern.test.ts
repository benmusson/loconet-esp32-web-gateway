/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import fieldPattern from '../../../src/utils/fieldPattern'

describe('fieldPattern', () => {
  it('writes every list index as a star', () => {
    expect(fieldPattern('zones.2.name')).toBe('zones.*.name')
    expect(fieldPattern('buildings.10.lights.look.color.3')).toBe(
      'buildings.*.lights.look.color.*'
    )
    expect(fieldPattern('timetable.dwell_min_s')).toBe('timetable.dwell_min_s')
  })
})
